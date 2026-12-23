'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
import type {
  FieldType,
  FormSettings,
  LayoutElement,
  OwnField,
  ResolvedField,
} from '@/types';
import { cn, readFileAsDataUrl } from '@/lib/utils';
import { PresetIcon } from '@/components/shared/PresetIcon';

export interface EditableSectionRenderContext {
  element: LayoutElement;
  settings: Partial<FormSettings>;
  props: Record<string, unknown>;
  disabled: boolean;
  isMobile: boolean;
  hasCustomBg: boolean;
  primary: string;
  secondary: string;
  accent: string;
  formFields: ResolvedField[];
  addFieldOpen: boolean;
  setAddFieldOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setProp: (key: string, value: unknown, coalesce?: boolean) => void;
  onUpdateProps: (
    propsPatch: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  onAddFormField?: (type: FieldType, label: string) => void;
  onUpdateFormField?: (key: string, patch: Partial<OwnField>) => void;
  onRemoveFormField?: (key: string) => void;
  onMoveFormField?: (key: string, dir: 'up' | 'down') => void;
}

export const QUICK_FIELD_TYPES: Array<{ type: FieldType; label: string }> = [
  { type: 'text', label: 'Short text' },
  { type: 'textarea', label: 'Long text' },
  { type: 'email', label: 'Email' },
  { type: 'phone', label: 'Phone' },
  { type: 'number', label: 'Number' },
  { type: 'date', label: 'Date' },
  { type: 'select', label: 'Dropdown' },
  { type: 'radio', label: 'Multiple choice (Radio)' },
  { type: 'checkbox', label: 'Checkbox' },
  { type: 'file', label: 'File upload' },
  { type: 'signature', label: 'Signature' },
];

export const ICON_OPTIONS = [
  { value: 'award', label: 'Award' },
  { value: 'clock', label: 'Clock' },
  { value: 'heart', label: 'Heart' },
  { value: 'dollar', label: 'Dollar' },
  { value: 'chart', label: 'Chart' },
  { value: 'graduation', label: 'Graduation' },
  { value: 'users', label: 'Users' },
  { value: 'check', label: 'Check' },
  { value: 'shield', label: 'Shield' },
  { value: 'code', label: 'Code' },
  { value: 'globe', label: 'Globe' },
  { value: 'zap', label: 'Speed / Zap' },
  { value: 'lock', label: 'Security' },
  { value: 'star', label: 'Star' },
  { value: 'briefcase', label: 'Business' },
  { value: 'settings', label: 'Settings' },
] as const;

export const OPTION_FIELD_TYPES = new Set<FieldType>([
  'select',
  'multiselect',
  'radio',
  'checkbox_group',
  'likert',
]);

interface EditableSectionBodyProps {
  element: LayoutElement;
  settings: Partial<FormSettings>;
  disabled?: boolean;
  onUpdateProps: (
    propsPatch: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  /** Form fields to display/edit inside Embedded Form (`form_section`) */
  formFields?: ResolvedField[];
  previewMode?: 'desktop' | 'mobile';
  onAddFormField?: (type: FieldType, label: string) => void;
  onUpdateFormField?: (key: string, patch: Partial<OwnField>) => void;
  onRemoveFormField?: (key: string) => void;
  onMoveFormField?: (key: string, dir: 'up' | 'down') => void;
}

export function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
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

/** Floating corner control to change/remove a section's background image. */
export function BgImageButton({
  imageUrl,
  disabled,
  dark = true,
  onChangeUrl,
}: {
  imageUrl: string;
  disabled?: boolean;
  dark?: boolean;
  onChangeUrl: (url: string) => void;
}) {
  const [urlOpen, setUrlOpen] = useState(false);
  const [draftUrl, setDraftUrl] = useState(imageUrl);

  if (disabled) return null;
  return (
    <div className="absolute top-2.5 right-2.5 z-20 flex flex-col items-end gap-1.5">
      <div
        className={cn(
          'flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold shadow-sm backdrop-blur-sm transition',
          dark
            ? 'border border-white/25 bg-black/45 text-white hover:bg-black/65'
            : 'border border-slate-300/80 bg-white/90 text-slate-700 hover:bg-white',
        )}
      >
        <label className="flex cursor-pointer items-center gap-1">
          <Upload className="size-3" />
          <span>{imageUrl ? 'Change BG' : 'Add BG'}</span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              readFileAsDataUrl(e.target.files?.[0], onChangeUrl);
              e.target.value = '';
            }}
          />
        </label>
        <button
          type="button"
          title="Paste background image URL"
          onClick={() => {
            setDraftUrl(imageUrl);
            setUrlOpen((v) => !v);
          }}
          className="rounded-full p-0.5 opacity-80 hover:opacity-100"
        >
          <Link2 className="size-3" />
        </button>
        {imageUrl ? (
          <button
            type="button"
            title="Remove background image"
            onClick={() => onChangeUrl('')}
            className="rounded-full p-0.5 opacity-80 hover:text-red-400 hover:opacity-100"
          >
            <Trash2 className="size-3" />
          </button>
        ) : null}
      </div>
      {urlOpen ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="flex w-64 items-center gap-1 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl"
        >
          <input
            type="url"
            autoFocus
            value={draftUrl}
            onChange={(e) => setDraftUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                onChangeUrl(draftUrl.trim());
                setUrlOpen(false);
              } else if (e.key === 'Escape') {
                setUrlOpen(false);
              }
            }}
            placeholder="https://... image URL"
            className="h-7 min-w-0 flex-1 rounded border border-slate-200 px-2 text-[11px] focus:border-[#2563EB] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => {
              onChangeUrl(draftUrl.trim());
              setUrlOpen(false);
            }}
            className="h-7 rounded bg-[#2563EB] px-2 text-[11px] font-semibold text-white hover:bg-[#1d4ed8]"
          >
            Save
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function InlineImageUpload({
  src,
  alt,
  className,
  imgClassName = 'object-contain',
  placeholder = 'Add image',
  disabled,
  onChangeUrl,
  linkUrl,
  onChangeLinkUrl,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  onChangeUrl: (url: string) => void;
  linkUrl?: string;
  onChangeLinkUrl?: (url: string) => void;
}) {
  const [urlMode, setUrlMode] = useState<'image' | 'link' | null>(null);
  const [draftVal, setDraftVal] = useState('');

  const openEditor = (mode: 'image' | 'link') => {
    setDraftVal(mode === 'image' ? src : (linkUrl ?? ''));
    setUrlMode((cur) => (cur === mode ? null : mode));
  };

  const commitEditor = () => {
    if (urlMode === 'image') onChangeUrl(draftVal.trim());
    if (urlMode === 'link') onChangeLinkUrl?.(draftVal.trim());
    setUrlMode(null);
  };

  return (
    <div className={cn('group/img relative', className)}>
      <div className="h-full w-full overflow-hidden rounded-lg">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={alt}
            className={cn('h-full w-full', imgClassName)}
          />
        ) : (
          <div className="flex h-full min-h-[52px] w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50/70 p-2 text-xs text-slate-500">
            <ImagePlus className="mb-0.5 size-4 text-slate-400" />
            <span className="truncate">{placeholder}</span>
          </div>
        )}
      </div>
      {!disabled ? (
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center gap-1 rounded-lg bg-slate-900/45 transition-opacity',
            urlMode
              ? 'opacity-100'
              : 'opacity-0 group-hover/img:opacity-100 focus-within:opacity-100',
          )}
        >
          <label
            title="Upload image"
            aria-label="Upload image"
            className="flex size-7 cursor-pointer items-center justify-center rounded-md bg-white text-slate-800 shadow-xs transition-colors hover:bg-slate-100"
          >
            <Upload className="size-3.5" aria-hidden="true" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                readFileAsDataUrl(e.target.files?.[0], onChangeUrl);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            title="Paste image URL"
            aria-label="Paste image URL"
            onClick={() => openEditor('image')}
            className={cn(
              'flex size-7 items-center justify-center rounded-md shadow-xs transition-colors',
              urlMode === 'image'
                ? 'bg-[#2563EB] text-white'
                : 'bg-white text-slate-800 hover:bg-slate-100',
            )}
          >
            <Link2 className="size-3.5" aria-hidden="true" />
          </button>
          {onChangeLinkUrl ? (
            <button
              type="button"
              title={linkUrl ? `Click link: ${linkUrl}` : 'Set click link'}
              aria-label="Set click link"
              onClick={() => openEditor('link')}
              className={cn(
                'flex size-7 items-center justify-center rounded-md shadow-xs transition-colors',
                linkUrl || urlMode === 'link'
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-white text-slate-800 hover:bg-slate-100',
              )}
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
          {src ? (
            <button
              type="button"
              title="Remove image"
              aria-label="Remove image"
              onClick={() => onChangeUrl('')}
              className="flex size-7 items-center justify-center rounded-md bg-white text-slate-700 shadow-xs transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : null}
      {urlMode && !disabled ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-full left-1/2 z-40 mt-1.5 flex w-60 -translate-x-1/2 items-center gap-1 rounded-lg border border-slate-200 bg-white p-1.5 text-slate-800 shadow-xl"
        >
          <input
            type="url"
            autoFocus
            value={draftVal}
            onChange={(e) => setDraftVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEditor();
              else if (e.key === 'Escape') setUrlMode(null);
            }}
            placeholder={
              urlMode === 'image' ? 'Paste image URL...' : 'Click link URL...'
            }
            className="h-7 min-w-0 flex-1 rounded border border-slate-200 px-2 text-[11px] focus:border-[#2563EB] focus:outline-none"
          />
          <button
            type="button"
            onClick={commitEditor}
            className="h-7 rounded bg-[#2563EB] px-2 text-[11px] font-semibold text-white hover:bg-[#1d4ed8]"
          >
            Save
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function FieldOptionsEditor({
  options,
  disabled,
  onChange,
}: {
  options: string[];
  disabled?: boolean;
  onChange: (next: string[]) => void;
}) {
  const [newOpt, setNewOpt] = useState('');
  const addOpt = () => {
    const trimmed = newOpt.trim();
    if (!trimmed) return;
    onChange([...options, trimmed]);
    setNewOpt('');
  };

  return (
    <div className="space-y-1.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/80 p-2">
      <div className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
        Dropdown / Choice Options
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt, idx) => (
          <span
            key={`${opt}-${idx}`}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
          >
            {opt}
            {!disabled ? (
              <button
                type="button"
                aria-label={`Remove option ${opt}`}
                onClick={() => onChange(options.filter((_, i) => i !== idx))}
                className="text-slate-400 hover:text-red-600"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </span>
        ))}
        {options.length === 0 ? (
          <span className="text-[11px] text-amber-600">
            No options yet — add some below!
          </span>
        ) : null}
      </div>
      {!disabled ? (
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={newOpt}
            onPointerDown={(e) => e.stopPropagation()}
            onChange={(e) => setNewOpt(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addOpt();
              }
            }}
            placeholder="Type an option and press Enter..."
            className="h-7 min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 text-[11px] focus:border-[#2563EB] focus:outline-none"
          />
          <button
            type="button"
            onClick={addOpt}
            className="inline-flex h-7 items-center gap-1 rounded bg-[#2563EB] px-2.5 text-[11px] font-semibold text-white hover:bg-[#1d4ed8]"
          >
            <Plus className="size-3" /> Add
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** Friendly Icon OR Uploaded Picture picker used in Icon Pillars & Stats Grid. */
export function IconOrImagePicker({
  icon,
  iconUrl,
  alt,
  dark = true,
  accentColor = '#252b69',
  size = 'lg',
  disabled,
  onChangeIcon,
  onChangeIconUrl,
  onSelectIcon,
}: {
  icon: string;
  iconUrl: string;
  alt: string;
  dark?: boolean;
  accentColor?: string;
  size?: 'lg' | 'md';
  disabled?: boolean;
  onChangeIcon: (nextIcon: string) => void;
  onChangeIconUrl: (nextUrl: string) => void;
  onSelectIcon?: (nextIcon: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popW = 264;
      const popH = 240;
      const left = Math.max(
        12,
        Math.min(
          window.innerWidth - popW - 12,
          rect.left + rect.width / 2 - popW / 2,
        ),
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

  return (
    <div className="relative flex flex-col items-center gap-1.5">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        title={
          disabled ? undefined : 'Click to pick an icon or upload a picture'
        }
        className={cn(
          'group/pick relative flex items-center justify-center rounded-xl transition',
          size === 'lg' ? 'size-24' : 'size-16',
          !disabled &&
            (dark
              ? 'cursor-pointer hover:bg-white/15 hover:ring-2 hover:ring-white/40'
              : 'cursor-pointer hover:bg-slate-200/70 hover:ring-2 hover:ring-[#2563EB]/40'),
        )}
      >
        {iconUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={iconUrl}
            alt={alt}
            className="h-full w-full object-contain p-1"
          />
        ) : (
          <span style={{ color: dark ? '#ffffff' : accentColor }}>
            <PresetIcon
              icon={icon || 'award'}
              className={size === 'lg' ? 'size-20' : 'size-14'}
            />
          </span>
        )}
        {!disabled ? (
          <span
            className={cn(
              'absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full shadow-sm transition',
              dark ? 'bg-white text-slate-800' : 'bg-[#2563EB] text-white',
            )}
          >
            <Pencil className="size-2.5" />
          </span>
        ) : null}
      </button>

      {open && !disabled && coords && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                position: 'fixed',
                top: `${coords.top}px`,
                left: `${coords.left}px`,
                width: '264px',
              }}
              className="z-[9999] rounded-xl border border-slate-200 bg-white p-3 text-left text-slate-800 shadow-2xl"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
                  Choose Icon or Picture
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded px-1 text-xs text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  Done
                </button>
              </div>

              <div className="mb-2.5 flex flex-wrap gap-1.5 border-b border-slate-100 pb-2.5">
                <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1d4ed8]">
                  <Upload className="size-3" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      readFileAsDataUrl(e.target.files?.[0], (url) => {
                        onChangeIconUrl(url);
                        setOpen(false);
                      });
                      e.target.value = '';
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const url = window.prompt(
                      'Paste icon / image URL',
                      iconUrl,
                    );
                    if (url !== null) {
                      onChangeIconUrl(url.trim());
                      setOpen(false);
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Link2 className="size-3" /> URL
                </button>
              </div>

              {iconUrl ? (
                <button
                  type="button"
                  onClick={() => {
                    onChangeIconUrl('');
                    setOpen(false);
                  }}
                  className="mb-2 w-full rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100"
                >
                  Remove picture (use icon)
                </button>
              ) : null}

              <div className="grid grid-cols-6 gap-1">
                {ICON_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    title={opt.label}
                    onClick={() => {
                      if (onSelectIcon) {
                        onSelectIcon(opt.value);
                      } else {
                        onChangeIcon(opt.value);
                        if (iconUrl) onChangeIconUrl('');
                      }
                      setOpen(false);
                    }}
                    className={cn(
                      'flex size-8 items-center justify-center rounded-lg border transition',
                      !iconUrl && icon === opt.value
                        ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-100',
                    )}
                  >
                    <PresetIcon icon={opt.value} className="size-4" />
                  </button>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
