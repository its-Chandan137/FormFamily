'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Paintbrush, Upload, X } from 'lucide-react';
import type { FormSettings } from '@/types';
import {
  GRADIENT_PRESETS,
  type CardBgConfig,
} from '@/lib/builder/sectionStyles';
import { cn, readFileAsDataUrl } from '@/lib/utils';

interface CardBackgroundPickerProps {
  value: CardBgConfig;
  settings: Partial<FormSettings>;
  disabled?: boolean;
  onChange: (patch: CardBgConfig) => void;
  className?: string;
}

export function CardBackgroundPicker({
  value,
  settings,
  disabled = false,
  onChange,
  className,
}: CardBackgroundPickerProps) {
  const [open, setOpen] = useState(false);
  const [gradStart, setGradStart] = useState('#252b69');
  const [gradEnd, setGradEnd] = useState('#a52225');
  const [gradAngle, setGradAngle] = useState(135);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  const bgMode = value.bgMode ?? 'none';
  const bgColor = value.bgColor ?? '';
  const bgGradient = value.bgGradient ?? '';
  const bgImageUrl = value.bgImageUrl ?? '';
  const bgOverlayColor = value.bgOverlayColor ?? '#0f172a';
  const bgOverlayOpacity =
    typeof value.bgOverlayOpacity === 'number' ? value.bgOverlayOpacity : 0.45;
  const hasCustomBg =
    (bgMode === 'solid' && Boolean(bgColor)) ||
    (bgMode === 'gradient' && Boolean(bgGradient)) ||
    (bgMode === 'image' && Boolean(bgImageUrl));

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popW = 280;
      const popH = 260;
      const left = Math.max(
        12,
        Math.min(window.innerWidth - popW - 12, rect.right - popW),
      );
      const fitsBelow = rect.bottom + 8 + popH < window.innerHeight - 12;
      const top = fitsBelow
        ? rect.bottom + 8
        : Math.max(12, rect.top - popH - 8);
      setCoords({ top, left });
    };
    updatePosition();

    const onDocPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    window.addEventListener('pointerdown', onDocPointerDown);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      window.removeEventListener('pointerdown', onDocPointerDown);
    };
  }, [open]);

  if (disabled) return null;

  const themeSwatches = [
    settings.primaryColor || '#252b69',
    settings.secondaryColor || '#10165e',
    settings.accentColor || '#a52225',
    '#ffffff',
    '#f8fafc',
    '#0f172a',
  ];

  const handleUploadBgImage = (file: File | undefined) => {
    readFileAsDataUrl(file, (dataUrl) => {
      onChange({
        bgMode: 'image',
        bgImageUrl: dataUrl,
      });
    });
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title="Card background (Color, Gradient, Image)"
        aria-label="Card background"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className={cn(
          'flex size-6 items-center justify-center rounded-full border shadow-xs transition',
          hasCustomBg
            ? 'border-[#2563EB] bg-[#2563EB] text-white'
            : 'border-slate-200 bg-white/95 text-slate-600 hover:border-[#2563EB] hover:text-[#2563EB]',
          className,
        )}
      >
        <Paintbrush className="size-3" />
      </button>

      {open && coords && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                top: `${coords.top}px`,
                left: `${coords.left}px`,
                width: '280px',
              }}
              className="z-[9999] rounded-xl border border-slate-200 bg-white p-3 text-left text-slate-800 shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                  Card Background
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-0.5 rounded px-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="size-3" />
                  Done
                </button>
              </div>

              <div className="mb-2.5 grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px] font-medium">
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
                        onChange({
                          bgMode: 'none',
                          bgColor: '',
                          bgGradient: '',
                          bgImageUrl: '',
                        });
                      } else {
                        onChange({ bgMode: m.id });
                      }
                    }}
                    className={cn(
                      'rounded-md py-1 transition-colors',
                      bgMode === m.id
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900',
                    )}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {bgMode === 'solid' ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {themeSwatches.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        title={hex}
                        onClick={() =>
                          onChange({ bgMode: 'solid', bgColor: hex })
                        }
                        style={{ backgroundColor: hex }}
                        className={cn(
                          'size-6 rounded-full border border-slate-300 transition hover:scale-110',
                          bgColor === hex &&
                            'ring-2 ring-[#2563EB] ring-offset-1',
                        )}
                      />
                    ))}
                    <label
                      title="Custom card color"
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600 hover:bg-slate-50"
                    >
                      <input
                        type="color"
                        className="size-4 cursor-pointer border-0 bg-transparent p-0"
                        value={bgColor || '#ffffff'}
                        onChange={(e) =>
                          onChange({ bgMode: 'solid', bgColor: e.target.value })
                        }
                      />
                      <span>Custom</span>
                    </label>
                  </div>
                </div>
              ) : null}

              {bgMode === 'gradient' ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-3 gap-1.5">
                    {GRADIENT_PRESETS.map((g) => (
                      <button
                        key={g.label}
                        type="button"
                        title={g.label}
                        onClick={() =>
                          onChange({ bgMode: 'gradient', bgGradient: g.value })
                        }
                        style={{ backgroundImage: g.value }}
                        className={cn(
                          'h-7 rounded-md border border-slate-200 text-[10px] font-medium text-white shadow-xs transition hover:scale-[1.03]',
                          bgGradient === g.value &&
                            'ring-2 ring-[#2563EB] ring-offset-1',
                        )}
                      >
                        <span className="drop-shadow-xs">{g.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                    <label className="flex items-center gap-1">
                      <span>From</span>
                      <input
                        type="color"
                        value={gradStart}
                        onChange={(e) => {
                          const c = e.target.value;
                          setGradStart(c);
                          onChange({
                            bgMode: 'gradient',
                            bgGradient: `linear-gradient(${gradAngle}deg, ${c} 0%, ${gradEnd} 100%)`,
                          });
                        }}
                        className="size-5 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      <span>To</span>
                      <input
                        type="color"
                        value={gradEnd}
                        onChange={(e) => {
                          const c = e.target.value;
                          setGradEnd(c);
                          onChange({
                            bgMode: 'gradient',
                            bgGradient: `linear-gradient(${gradAngle}deg, ${gradStart} 0%, ${c} 100%)`,
                          });
                        }}
                        className="size-5 cursor-pointer border-0 bg-transparent p-0"
                      />
                    </label>
                    <select
                      aria-label="Gradient angle"
                      value={gradAngle}
                      onChange={(e) => {
                        const ang = Number(e.target.value);
                        setGradAngle(ang);
                        onChange({
                          bgMode: 'gradient',
                          bgGradient: `linear-gradient(${ang}deg, ${gradStart} 0%, ${gradEnd} 100%)`,
                        });
                      }}
                      className="ml-auto h-6 rounded border border-slate-200 bg-white px-1 text-[11px]"
                    >
                      <option value={90}>→ 90°</option>
                      <option value={135}>↘ 135°</option>
                      <option value={180}>↓ 180°</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {bgMode === 'image' ? (
                <div className="space-y-2 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100">
                      <Upload className="size-3.5" />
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
                        onChange({
                          bgMode: 'image',
                          bgImageUrl: e.target.value,
                        })
                      }
                      className="h-7 min-w-0 flex-1 rounded-md border border-slate-200 px-2 text-[11px] focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <span>Overlay</span>
                    <input
                      type="color"
                      value={bgOverlayColor}
                      onChange={(e) =>
                        onChange({ bgOverlayColor: e.target.value })
                      }
                      className="size-5 cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="range"
                      min={0}
                      max={0.9}
                      step={0.05}
                      value={bgOverlayOpacity}
                      onChange={(e) =>
                        onChange({ bgOverlayOpacity: Number(e.target.value) })
                      }
                      className="flex-1 accent-[#2563EB]"
                    />
                    <span className="w-8 text-right tabular-nums">
                      {Math.round(bgOverlayOpacity * 100)}%
                    </span>
                  </div>
                </div>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
