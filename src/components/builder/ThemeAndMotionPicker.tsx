'use client';

import { Sparkles } from 'lucide-react';
import type { AnimationStyle } from '@/types';
import {
  ANIMATION_OPTIONS,
  hueFromHex,
  paletteFromHue,
  QUICK_COLOR_SWATCHES,
} from '@/lib/builder/theme';
import { cn } from '@/lib/utils';

interface ThemeAndMotionPickerProps {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  animationStyle?: AnimationStyle;
  onChangeColors: (colors: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
  }) => void;
  onChangeAnimation?: (style: AnimationStyle) => void;
  compact?: boolean;
}

export function ThemeAndMotionPicker({
  primaryColor,
  secondaryColor,
  accentColor,
  animationStyle = 'blur-reveal',
  onChangeColors,
  onChangeAnimation,
  compact = false,
}: ThemeAndMotionPickerProps) {
  const currentHue = hueFromHex(primaryColor);

  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="dark:text-foreground text-xs font-medium text-[#17213D]">
            Brand Color Slider
          </span>
          <span className="font-mono text-[11px] text-[#75809A]">
            Hue {currentHue}°
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={currentHue}
          aria-label="Brand color hue slider"
          onChange={(e) => {
            const palette = paletteFromHue(Number(e.target.value));
            onChangeColors(palette);
          }}
          className="h-3 w-full cursor-pointer appearance-none rounded-full border border-black/10"
          style={{
            background:
              'linear-gradient(to right, #ef4444 0%, #eab308 17%, #22c55e 33%, #06b6d4 50%, #3b82f6 67%, #a855f7 83%, #ef4444 100%)',
          }}
        />
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {QUICK_COLOR_SWATCHES.map((swatch) => {
            const active =
              swatch.primaryColor.toLowerCase() ===
                primaryColor.toLowerCase() &&
              swatch.accentColor.toLowerCase() === accentColor.toLowerCase();
            return (
              <button
                key={swatch.name}
                type="button"
                title={swatch.name}
                onClick={() =>
                  onChangeColors({
                    primaryColor: swatch.primaryColor,
                    secondaryColor: swatch.secondaryColor,
                    accentColor: swatch.accentColor,
                  })
                }
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition',
                  active
                    ? 'border-[#5945F5] bg-[#F1EEFF] text-[#5945F5]'
                    : 'border-[#E5E9F2] bg-white text-[#4B587C] hover:bg-slate-50',
                )}
              >
                <span className="flex -space-x-1">
                  <span
                    className="size-3 rounded-full border border-white"
                    style={{ backgroundColor: swatch.primaryColor }}
                  />
                  <span
                    className="size-3 rounded-full border border-white"
                    style={{ backgroundColor: swatch.accentColor }}
                  />
                </span>
                {!compact ? <span>{swatch.name}</span> : null}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={cn(
          'grid gap-2.5',
          compact ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-3',
        )}
      >
        {(
          [
            { key: 'primaryColor', label: 'Primary', value: primaryColor },
            {
              key: 'secondaryColor',
              label: 'Secondary',
              value: secondaryColor,
            },
            { key: 'accentColor', label: 'Accent CTA', value: accentColor },
          ] as const
        ).map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-2 rounded-xl border border-[#E5E9F2] bg-white px-2.5 py-2 text-xs"
          >
            <input
              type="color"
              value={
                /^#[0-9a-fA-F]{6}$/.test(item.value) ? item.value : '#2563eb'
              }
              onChange={(e) =>
                onChangeColors({
                  primaryColor,
                  secondaryColor,
                  accentColor,
                  [item.key]: e.target.value,
                })
              }
              className="size-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
              aria-label={`${item.label} color`}
            />
            <div className="min-w-0 flex-1">
              <div className="font-medium text-[#17213D]">{item.label}</div>
              <input
                type="text"
                value={item.value}
                maxLength={7}
                aria-label={`${item.label} hex color`}
                placeholder="#000000"
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  const next = raw.startsWith('#') ? raw : `#${raw}`;
                  onChangeColors({
                    primaryColor,
                    secondaryColor,
                    accentColor,
                    [item.key]: next,
                  });
                }}
                className="w-full rounded border border-transparent bg-transparent font-mono text-[11px] text-[#4B587C] hover:border-slate-200 focus:border-[#2563EB] focus:bg-slate-50 focus:outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      {onChangeAnimation ? (
        <div className="space-y-2 pt-1">
          <div className="dark:text-foreground flex items-center gap-1.5 text-xs font-medium text-[#17213D]">
            <Sparkles className="size-3.5 text-[#5945F5]" />
            <span>Entrance Animations</span>
          </div>
          <div
            className={cn(
              'grid gap-2',
              compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2',
            )}
          >
            {ANIMATION_OPTIONS.map((opt) => {
              const active = animationStyle === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeAnimation(opt.value)}
                  className={cn(
                    'rounded-xl border px-3 py-2 text-left transition-all',
                    active
                      ? 'border-[#5945F5] bg-[#F7F6FF] ring-1 ring-[#5945F5]/20'
                      : 'border-[#E5E9F2] bg-white hover:bg-slate-50',
                  )}
                >
                  <div className="text-xs font-semibold text-[#17213D]">
                    {opt.label}
                  </div>
                  <div className="text-[11px] text-[#75809A]">
                    {opt.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
