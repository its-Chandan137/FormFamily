'use client';

import { RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  LANDING_PAGE_FONTS,
  SECTION_FONT_SIZES,
  SECTION_FONT_STYLES,
} from '@/lib/builder/sectionStyles';
import { cn } from '@/lib/utils';
import type { FormSettings } from '@/types';

interface SectionAppearanceControlsProps {
  props: Record<string, unknown>;
  settings: Partial<FormSettings>;
  disabled?: boolean;
  onChangeProps: (
    nextProps: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  elementId: string;
}

export function SectionAppearanceControls({
  props,
  settings,
  disabled,
  onChangeProps,
  elementId,
}: SectionAppearanceControlsProps) {
  const fontFamily =
    typeof props.sectionFontFamily === 'string' ? props.sectionFontFamily : '';
  const fontSize =
    typeof props.sectionFontSize === 'string' ? props.sectionFontSize : '';
  const fontStyle =
    typeof props.sectionFontStyle === 'string' ? props.sectionFontStyle : '';
  const textColor =
    typeof props.sectionTextColor === 'string' ? props.sectionTextColor : '';
  const bgColor =
    typeof props.sectionBgColor === 'string' ? props.sectionBgColor : '';

  const themePrimary = settings.primaryColor || '#252b69';
  const themeSecondary = settings.secondaryColor || '#10165e';
  const themeAccent = settings.accentColor || '#a3232d';

  const bgSwatches = Array.from(
    new Set([
      themePrimary,
      themeSecondary,
      themeAccent,
      '#ffffff',
      '#f4f5f7',
      '#1e293b',
      '#313233',
    ]),
  );

  const textSwatches = Array.from(
    new Set([themePrimary, themeAccent, '#ffffff', '#0f172a', '#475569']),
  );

  const setField = (key: string, value: string, coalesce = false) => {
    onChangeProps(
      { ...props, [key]: value },
      coalesce ? `el.${elementId}.${key}` : undefined,
    );
  };

  return (
    <div className="space-y-3 border-t border-[#E5E9F2] pt-3">
      <div className="text-xs font-semibold text-[#17213D]">
        Typography &amp; Colors
      </div>

      <div className="space-y-1">
        <Label className="text-[11px] font-medium text-[#4B587C]">
          Font family
        </Label>
        <select
          className="h-9 w-full rounded-lg border border-[#E5E9F2] bg-white px-2.5 text-xs text-[#17213D]"
          value={fontFamily}
          disabled={disabled}
          onChange={(e) => setField('sectionFontFamily', e.target.value)}
        >
          {LANDING_PAGE_FONTS.map((f) => (
            <option key={f.value || 'default'} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-[#4B587C]">
            Font style
          </Label>
          <select
            className="h-9 w-full rounded-lg border border-[#E5E9F2] bg-white px-2 text-xs text-[#17213D]"
            value={fontStyle}
            disabled={disabled}
            onChange={(e) => setField('sectionFontStyle', e.target.value)}
          >
            {SECTION_FONT_STYLES.map((st) => (
              <option key={st.value || 'default'} value={st.value}>
                {st.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <Label className="text-[11px] font-medium text-[#4B587C]">
            Font size
          </Label>
          <select
            className="h-9 w-full rounded-lg border border-[#E5E9F2] bg-white px-2 text-xs text-[#17213D]"
            value={fontSize}
            disabled={disabled}
            onChange={(e) => setField('sectionFontSize', e.target.value)}
          >
            {SECTION_FONT_SIZES.map((sz) => (
              <option key={sz.value || 'default'} value={sz.value}>
                {sz.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-[11px] font-medium text-[#4B587C]">
            Text color
          </Label>
          {textColor ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => setField('sectionTextColor', '')}
              className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#17213D]"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {textSwatches.map((hex) => (
            <button
              key={hex}
              type="button"
              disabled={disabled}
              onClick={() => setField('sectionTextColor', hex)}
              title={`Use ${hex}`}
              aria-label={`Set text color ${hex}`}
              className={cn(
                'size-6 rounded-md border transition-transform hover:scale-105',
                textColor.toLowerCase() === hex.toLowerCase()
                  ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30'
                  : 'border-slate-300',
              )}
              style={{ backgroundColor: hex }}
            />
          ))}
          <input
            type="color"
            disabled={disabled}
            aria-label="Custom text color"
            value={textColor || '#0f172a'}
            onChange={(e) => setField('sectionTextColor', e.target.value, true)}
            className="h-6 w-7 cursor-pointer rounded border border-[#E5E9F2] bg-white p-0.5"
          />
          <Input
            className="h-7 w-24 font-mono text-[11px]"
            value={textColor}
            disabled={disabled}
            placeholder="Default"
            onChange={(e) => setField('sectionTextColor', e.target.value, true)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label className="text-[11px] font-medium text-[#4B587C]">
            Background color
          </Label>
          {bgColor ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => setField('sectionBgColor', '')}
              className="inline-flex items-center gap-1 text-[11px] text-[#64748B] hover:text-[#17213D]"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {bgSwatches.map((hex) => (
            <button
              key={hex}
              type="button"
              disabled={disabled}
              onClick={() => setField('sectionBgColor', hex)}
              title={`Use theme/preset ${hex}`}
              aria-label={`Set background color ${hex}`}
              className={cn(
                'size-6 rounded-md border transition-transform hover:scale-105',
                bgColor.toLowerCase() === hex.toLowerCase()
                  ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30'
                  : 'border-slate-300',
              )}
              style={{ backgroundColor: hex }}
            />
          ))}
          <input
            type="color"
            disabled={disabled}
            aria-label="Custom background color"
            value={bgColor || themePrimary}
            onChange={(e) => setField('sectionBgColor', e.target.value, true)}
            className="h-6 w-7 cursor-pointer rounded border border-[#E5E9F2] bg-white p-0.5"
          />
          <Input
            className="h-7 w-24 font-mono text-[11px]"
            value={bgColor}
            disabled={disabled}
            placeholder="Theme"
            onChange={(e) => setField('sectionBgColor', e.target.value, true)}
          />
        </div>
      </div>
    </div>
  );
}
