'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { nanoid } from 'nanoid';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Lock,
  MousePointerClick,
  Paintbrush,
  Trash2,
  Type,
} from 'lucide-react';
import type {
  ElementType,
  FormSettings,
  FreeformBlock,
  LayoutElement,
  SectionCategory,
} from '@/types';
import {
  BODY_SECTION_PRESETS,
  getCategoryForElementType,
  getDefaultElementProps,
  SECTION_CATEGORIES,
  SECTION_REGISTRY,
} from '@/lib/builder/sections';
import { GRADIENT_PRESETS } from '@/lib/builder/sectionStyles';
import { cn, readFileAsDataUrl } from '@/lib/utils';

interface SectionInlineToolbarProps {
  element: LayoutElement;
  settings: Partial<FormSettings>;
  isOwn: boolean;
  locked?: boolean;
  onUpdateElement: (
    patch: Partial<LayoutElement>,
    coalesceKey?: string,
  ) => void;
  onUpdateProps: (
    propsPatch: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDuplicate?: () => void;
  onToggleHidden?: () => void;
  onRemove?: () => void;
}

export function SectionInlineToolbar({
  element,
  settings,
  isOwn,
  locked = false,
  onUpdateElement,
  onUpdateProps,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onToggleHidden,
  onRemove,
}: SectionInlineToolbarProps) {
  const [bgOpen, setBgOpen] = useState(false);
  const [gradStart, setGradStart] = useState('#252b69');
  const [gradEnd, setGradEnd] = useState('#10165e');
  const [gradAngle, setGradAngle] = useState(135);
  const bgTriggerRef = useRef<HTMLButtonElement | null>(null);
  const bgPopoverRef = useRef<HTMLDivElement | null>(null);
  const [bgCoords, setBgCoords] = useState<{
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!bgOpen) return;
    const updatePosition = () => {
      const rect = bgTriggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popW = Math.min(288, window.innerWidth - 24);
      const popH = 260;
      const left = Math.max(
        12,
        Math.min(window.innerWidth - popW - 12, rect.right - popW),
      );
      const fitsBelow = rect.bottom + 8 + popH < window.innerHeight - 12;
      const top = fitsBelow
        ? rect.bottom + 8
        : Math.max(12, rect.top - popH - 8);
      setBgCoords({ top, left });
    };
    updatePosition();

    const onDocPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        bgTriggerRef.current?.contains(target) ||
        bgPopoverRef.current?.contains(target)
      ) {
        return;
      }
      setBgOpen(false);
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('pointerdown', onDocPointerDown);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('pointerdown', onDocPointerDown);
    };
  }, [bgOpen]);

  const category = getCategoryForElementType(element.type);
  const props = element.props ?? {};
  const bgMode =
    typeof props.sectionBgMode === 'string' ? props.sectionBgMode : 'none';
  const bgColor =
    typeof props.sectionBgColor === 'string' ? props.sectionBgColor : '#ffffff';
  const bgImageUrl =
    typeof props.sectionBgImageUrl === 'string' ? props.sectionBgImageUrl : '';
  const bgOverlayColor =
    typeof props.sectionBgOverlayColor === 'string'
      ? props.sectionBgOverlayColor
      : '#0f172a';
  const bgOverlayOpacity =
    typeof props.sectionBgOverlayOpacity === 'number'
      ? props.sectionBgOverlayOpacity
      : 0.45;
  const minHeight =
    typeof props.sectionMinHeight === 'number' ? props.sectionMinHeight : 0;

  const existingBlocks = Array.isArray(props.freeformBlocks)
    ? (props.freeformBlocks as FreeformBlock[])
    : [];

  const resolveNextSectionLabel = (
    prevType: ElementType,
    fallbackLabel: string,
  ): string | undefined => {
    const current = element.sectionLabel?.trim();
    const genericLabels = new Set<string>([
      'Body Section',
      'Header Section',
      'Footer Section',
      'Embedded Form Section',
      'Section',
      ...SECTION_CATEGORIES.map((c) => c.label),
      ...BODY_SECTION_PRESETS.map((p) => p.label),
      ...(SECTION_REGISTRY[prevType]?.label
        ? [SECTION_REGISTRY[prevType].label]
        : []),
    ]);
    if (!current || genericLabels.has(current)) {
      return fallbackLabel;
    }
    return undefined;
  };

  const handleCategoryChange = (nextCat: SectionCategory) => {
    if (!isOwn || locked) return;
    const catMeta = SECTION_CATEGORIES.find((c) => c.id === nextCat);
    if (!catMeta) return;
    const nextType = catMeta.defaultType;
    if (nextType === element.type) return;
    const defaults = getDefaultElementProps(nextType);
    // Preserve freeformBlocks and section background/appearance props
    const merged: Record<string, unknown> = { ...defaults };
    for (const [k, v] of Object.entries(props)) {
      if (
        k.startsWith('section') ||
        k === 'freeformBlocks' ||
        (v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))
      ) {
        merged[k] = v;
      }
    }
    const nextSectionLabel = resolveNextSectionLabel(
      element.type,
      SECTION_REGISTRY[nextType]?.label ?? catMeta.label,
    );
    onUpdateElement({
      type: nextType,
      props: merged,
      ...(nextSectionLabel ? { sectionLabel: nextSectionLabel } : {}),
    });
  };

  const handleBodyPresetChange = (nextType: ElementType) => {
    if (!isOwn || locked) return;
    if (nextType === element.type) return;
    const defaults = getDefaultElementProps(nextType);
    const merged: Record<string, unknown> = { ...defaults };
    for (const [k, v] of Object.entries(props)) {
      if (
        k.startsWith('section') ||
        k === 'freeformBlocks' ||
        (v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))
      ) {
        merged[k] = v;
      }
    }
    const presetLabel =
      BODY_SECTION_PRESETS.find((p) => p.type === nextType)?.label ??
      SECTION_REGISTRY[nextType]?.label ??
      'Body Section';
    const nextSectionLabel = resolveNextSectionLabel(element.type, presetLabel);
    onUpdateElement({
      type: nextType,
      props: merged,
      ...(nextSectionLabel ? { sectionLabel: nextSectionLabel } : {}),
    });
  };

  const addFreeformText = () => {
    if (locked) return;
    const nextBlock: FreeformBlock = {
      id: `obj_${nanoid(6)}`,
      kind: 'text',
      x: 8 + ((existingBlocks.length * 6) % 40),
      y: 12 + (existingBlocks.length % 4) * 24,
      width: 280,
      zIndex: 10 + existingBlocks.length,
      html: '<p>Double-click or click to edit this text box</p>',
    };
    onUpdateProps({ freeformBlocks: [...existingBlocks, nextBlock] });
  };

  const addFreeformImage = (imageUrl: string) => {
    if (locked) return;
    const nextBlock: FreeformBlock = {
      id: `obj_${nanoid(6)}`,
      kind: 'image',
      x: 10 + ((existingBlocks.length * 8) % 45),
      y: 20 + existingBlocks.length * 30,
      width: 240,
      height: 170,
      zIndex: 10 + existingBlocks.length,
      imageUrl,
      imageAlt: 'Section image',
      objectFit: 'contain',
      borderRadius: 8,
    };
    onUpdateProps({ freeformBlocks: [...existingBlocks, nextBlock] });
  };

  const addFreeformButton = () => {
    if (locked) return;
    const nextBlock: FreeformBlock = {
      id: `obj_${nanoid(6)}`,
      kind: 'button',
      x: 10 + ((existingBlocks.length * 8) % 50),
      y: 20 + existingBlocks.length * 30,
      width: 150,
      height: 40,
      zIndex: 10 + existingBlocks.length,
      label: 'Click Here',
      href: '#apply',
      backgroundColor: settings.accentColor || '#2563EB',
      textColor: '#ffffff',
      borderRadius: 9999,
    };
    onUpdateProps({ freeformBlocks: [...existingBlocks, nextBlock] });
  };

  const handleUploadPicture = (file: File | undefined) => {
    readFileAsDataUrl(file, addFreeformImage);
  };

  const handleUploadBgImage = (file: File | undefined) => {
    readFileAsDataUrl(file, (dataUrl) => {
      onUpdateProps({
        sectionBgMode: 'image',
        sectionBgImageUrl: dataUrl,
      });
    });
  };

  const themeSwatches = Array.from(
    new Set([
      settings.primaryColor || '#252b69',
      settings.secondaryColor || '#10165e',
      settings.accentColor || '#a3232d',
      '#ffffff',
      '#f8fafc',
      '#0f172a',
    ]),
  );

  return (
    <div
      className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-50/95 px-3 py-2 text-xs"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {locked ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-[11px] font-medium text-amber-800">
            <Lock className="size-3" /> Locked by parent
          </span>
        ) : null}

        {/* 4 Categories Switcher */}
        <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
          {SECTION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              disabled={!isOwn || locked}
              onClick={() => handleCategoryChange(cat.id)}
              className={cn(
                'rounded-md px-2 py-1 text-[11px] font-medium transition-colors',
                category === cat.id
                  ? 'bg-[#2563EB] text-white'
                  : 'text-slate-600 hover:bg-slate-100 disabled:opacity-50',
              )}
              title={cat.description}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Body Preset / Style Switcher */}
        {category === 'body' ? (
          <select
            aria-label="Body section style"
            disabled={!isOwn || locked}
            value={element.type}
            onChange={(e) =>
              handleBodyPresetChange(e.target.value as ElementType)
            }
            className="h-7 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 disabled:opacity-50"
          >
            {BODY_SECTION_PRESETS.map((preset) => (
              <option key={preset.type} value={preset.type}>
                Style: {preset.label}
              </option>
            ))}
          </select>
        ) : null}

        {/* Add Text Box & Add Picture */}
        {!locked ? (
          <>
            <button
              type="button"
              onClick={addFreeformText}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              title="Add a movable & resizable text box"
            >
              <Type className="size-3.5 text-[#2563EB]" />+ Text Box
            </button>

            <button
              type="button"
              onClick={addFreeformButton}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              title="Add a movable & resizable button"
            >
              <MousePointerClick className="size-3.5 text-[#2563EB]" />+ Button
            </button>

            <label
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              title="Upload a movable & resizable picture"
            >
              <ImagePlus className="size-3.5 text-[#2563EB]" />
              + Picture
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleUploadPicture(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>

            {/* Background Popover Trigger */}
            <div className="relative">
              <button
                ref={bgTriggerRef}
                type="button"
                onClick={() => setBgOpen((v) => !v)}
                className={cn(
                  'inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors',
                  bgOpen
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100',
                )}
              >
                <Paintbrush className="size-3.5" />
                Background
              </button>

              {bgOpen && bgCoords && typeof document !== 'undefined'
                ? createPortal(
                    <div
                      ref={bgPopoverRef}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      style={{
                        position: 'fixed',
                        top: `${bgCoords.top}px`,
                        left: `${bgCoords.left}px`,
                        width: '288px',
                        maxWidth: 'calc(100vw - 24px)',
                      }}
                      className="z-[9999] space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xl"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-800">
                          Section Background
                        </span>
                        <button
                          type="button"
                          className="text-[11px] text-slate-500 hover:text-slate-800"
                          onClick={() => setBgOpen(false)}
                        >
                          Done
                        </button>
                      </div>

                      <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px]">
                        {(
                          [
                            { id: 'none', label: 'Default' },
                            { id: 'solid', label: 'Color' },
                            { id: 'gradient', label: 'Gradient' },
                            { id: 'image', label: 'Image' },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              if (m.id === 'none') {
                                onUpdateProps({
                                  sectionBgMode: 'none',
                                  sectionBgColor: '',
                                  sectionBgGradient: '',
                                  sectionBgImageUrl: '',
                                });
                              } else {
                                onUpdateProps({ sectionBgMode: m.id });
                              }
                            }}
                            className={cn(
                              'rounded-md py-1 font-medium',
                              bgMode === m.id
                                ? 'bg-white text-[#2563EB] shadow-xs'
                                : 'text-slate-600',
                            )}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>

                      {bgMode === 'solid' ? (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1.5">
                            {themeSwatches.map((hex) => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() =>
                                  onUpdateProps({
                                    sectionBgMode: 'solid',
                                    sectionBgColor: hex,
                                  })
                                }
                                style={{ backgroundColor: hex }}
                                className={cn(
                                  'size-6 rounded-full border border-slate-300',
                                  bgColor === hex && 'ring-2 ring-[#2563EB]',
                                )}
                                title={hex}
                              />
                            ))}
                            <input
                              type="color"
                              value={bgColor || '#ffffff'}
                              onChange={(e) =>
                                onUpdateProps(
                                  {
                                    sectionBgMode: 'solid',
                                    sectionBgColor: e.target.value,
                                  },
                                  `el.${element.id}.bgColor`,
                                )
                              }
                              className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                            />
                          </div>
                        </div>
                      ) : null}

                      {bgMode === 'gradient' ? (
                        <div className="space-y-2.5">
                          <div className="grid grid-cols-3 gap-1.5">
                            {GRADIENT_PRESETS.map((g) => (
                              <button
                                key={g.label}
                                type="button"
                                onClick={() =>
                                  onUpdateProps({
                                    sectionBgMode: 'gradient',
                                    sectionBgGradient: g.value,
                                  })
                                }
                                style={{ backgroundImage: g.value }}
                                className="h-8 rounded-md border border-slate-200 text-[10px] font-medium text-white shadow-xs"
                                title={g.label}
                              >
                                <span className="drop-shadow-xs">
                                  {g.label}
                                </span>
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-2 text-[11px]">
                            <label className="flex items-center gap-1">
                              From
                              <input
                                type="color"
                                value={gradStart}
                                onChange={(e) => {
                                  const c = e.target.value;
                                  setGradStart(c);
                                  onUpdateProps({
                                    sectionBgMode: 'gradient',
                                    sectionBgGradient: `linear-gradient(${gradAngle}deg, ${c} 0%, ${gradEnd} 100%)`,
                                  });
                                }}
                              />
                            </label>
                            <label className="flex items-center gap-1">
                              To
                              <input
                                type="color"
                                value={gradEnd}
                                onChange={(e) => {
                                  const c = e.target.value;
                                  setGradEnd(c);
                                  onUpdateProps({
                                    sectionBgMode: 'gradient',
                                    sectionBgGradient: `linear-gradient(${gradAngle}deg, ${gradStart} 0%, ${c} 100%)`,
                                  });
                                }}
                              />
                            </label>
                            <input
                              type="range"
                              min={0}
                              max={360}
                              value={gradAngle}
                              onChange={(e) => {
                                const ang = Number(e.target.value);
                                setGradAngle(ang);
                                onUpdateProps({
                                  sectionBgMode: 'gradient',
                                  sectionBgGradient: `linear-gradient(${ang}deg, ${gradStart} 0%, ${gradEnd} 100%)`,
                                });
                              }}
                              className="w-20"
                              title="Gradient angle"
                            />
                          </div>
                        </div>
                      ) : null}

                      {bgMode === 'image' ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-1.5">
                            <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100">
                              <ImagePlus className="size-3.5" />
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleUploadBgImage(e.target.files?.[0])
                                }
                              />
                            </label>
                            <input
                              type="url"
                              placeholder="or paste image URL..."
                              value={bgImageUrl}
                              onChange={(e) =>
                                onUpdateProps({
                                  sectionBgMode: 'image',
                                  sectionBgImageUrl: e.target.value,
                                })
                              }
                              className="h-7 min-w-0 flex-1 rounded-md border border-slate-200 px-2 text-[11px]"
                            />
                          </div>
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <label className="flex shrink-0 items-center gap-1">
                              Overlay
                              <input
                                type="color"
                                value={bgOverlayColor}
                                onChange={(e) =>
                                  onUpdateProps({
                                    sectionBgOverlayColor: e.target.value,
                                  })
                                }
                              />
                            </label>
                            <label className="flex min-w-0 flex-1 items-center gap-1.5">
                              <span className="shrink-0">Opacity</span>
                              <input
                                type="range"
                                min={0}
                                max={0.95}
                                step={0.05}
                                value={bgOverlayOpacity}
                                onChange={(e) =>
                                  onUpdateProps({
                                    sectionBgOverlayOpacity: Number(
                                      e.target.value,
                                    ),
                                  })
                                }
                                className="w-full min-w-0"
                              />
                            </label>
                          </div>
                        </div>
                      ) : null}

                      <div className="border-t border-slate-100 pt-2">
                        <label className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
                          <span>
                            Min height ({minHeight ? `${minHeight}px` : 'auto'})
                          </span>
                          <input
                            type="range"
                            min={0}
                            max={640}
                            step={40}
                            value={minHeight}
                            onChange={(e) =>
                              onUpdateProps({
                                sectionMinHeight: Number(e.target.value),
                              })
                            }
                            className="w-28"
                          />
                        </label>
                      </div>
                    </div>,
                    document.body,
                  )
                : null}
            </div>
          </>
        ) : null}
      </div>

      {/* Right actions: move, duplicate, hide, delete */}
      <div className="flex items-center gap-0.5">
        {onMoveUp ? (
          <button
            type="button"
            onClick={onMoveUp}
            title="Move section up"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            <ArrowUp className="size-3.5" />
          </button>
        ) : null}
        {onMoveDown ? (
          <button
            type="button"
            onClick={onMoveDown}
            title="Move section down"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            <ArrowDown className="size-3.5" />
          </button>
        ) : null}
        {onDuplicate && isOwn ? (
          <button
            type="button"
            onClick={onDuplicate}
            title="Duplicate section"
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            <Copy className="size-3.5" />
          </button>
        ) : null}
        {onToggleHidden && !locked ? (
          <button
            type="button"
            onClick={onToggleHidden}
            title={element.hidden ? 'Show section' : 'Hide section'}
            className="rounded p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
          >
            {element.hidden ? (
              <EyeOff className="size-3.5 text-amber-600" />
            ) : (
              <Eye className="size-3.5" />
            )}
          </button>
        ) : null}
        {onRemove && isOwn ? (
          <button
            type="button"
            onClick={onRemove}
            title="Delete section"
            className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="size-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
