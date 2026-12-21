'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Columns2,
  DollarSign,
  ExternalLink,
  Globe,
  GraduationCap,
  Heart,
  ImagePlus,
  Link2,
  Lock,
  Pencil,
  Play,
  Plus,
  Quote,
  RectangleHorizontal,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  Users,
  X,
  Zap,
} from 'lucide-react';
import type {
  FieldType,
  FormSettings,
  FreeformBlock,
  LayoutElement,
  OwnField,
  ResolvedField,
} from '@/types';
import { getSectionAppearanceStyle } from '@/lib/builder/sectionStyles';
import { cn } from '@/lib/utils';
import { WordRichTextEditor } from './WordRichTextEditor';
import {
  FreeformObjectLayer,
  getFreeformMinHeight,
} from './FreeformObjectLayer';

const QUICK_FIELD_TYPES: Array<{ type: FieldType; label: string }> = [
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

const ICON_OPTIONS = [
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

const OPTION_FIELD_TYPES = new Set<FieldType>([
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

function renderPresetIcon(icon: string, className: string) {
  switch (icon) {
    case 'clock':
      return <Clock className={className} strokeWidth={1.6} />;
    case 'heart':
      return <Heart className={className} strokeWidth={1.6} />;
    case 'dollar':
      return <DollarSign className={className} strokeWidth={1.6} />;
    case 'chart':
      return <BarChart3 className={className} strokeWidth={1.6} />;
    case 'graduation':
      return <GraduationCap className={className} strokeWidth={1.6} />;
    case 'users':
      return <Users className={className} strokeWidth={1.6} />;
    case 'check':
      return <CheckCircle2 className={className} strokeWidth={1.6} />;
    case 'shield':
      return <ShieldCheck className={className} strokeWidth={1.6} />;
    case 'code':
      return <Code2 className={className} strokeWidth={1.6} />;
    case 'globe':
      return <Globe className={className} strokeWidth={1.6} />;
    case 'zap':
      return <Zap className={className} strokeWidth={1.6} />;
    case 'lock':
      return <Lock className={className} strokeWidth={1.6} />;
    case 'star':
      return <Star className={className} strokeWidth={1.6} />;
    case 'briefcase':
      return <Briefcase className={className} strokeWidth={1.6} />;
    case 'settings':
      return <Settings className={className} strokeWidth={1.6} />;
    default:
      return <Award className={className} strokeWidth={1.6} />;
  }
}

function readImageAsDataUrl(
  file: File | undefined,
  onLoaded: (dataUrl: string) => void,
) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === 'string') onLoaded(reader.result);
  };
  reader.readAsDataURL(file);
}

/** Floating corner control to change/remove a section's background image. */
function BgImageButton({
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
              readImageAsDataUrl(e.target.files?.[0], onChangeUrl);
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

function InlineImageUpload({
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
                readImageAsDataUrl(e.target.files?.[0], onChangeUrl);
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

function FieldOptionsEditor({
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
function IconOrImagePicker({
  icon,
  iconUrl,
  alt,
  dark = true,
  accentColor = '#252b69',
  size = 'lg',
  disabled,
  onChangeIcon,
  onChangeIconUrl,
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
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex flex-col items-center gap-1.5">
      <button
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
            {renderPresetIcon(
              icon || 'award',
              size === 'lg' ? 'size-12' : 'size-9',
            )}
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

      {open && !disabled ? (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-full z-40 mt-1.5 w-60 rounded-xl border border-slate-200 bg-white p-3 text-left text-slate-800 shadow-2xl"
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

          <div className="mb-2 grid grid-cols-5 gap-1">
            {ICON_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                title={opt.label}
                onClick={() => {
                  onChangeIcon(opt.value);
                  onChangeIconUrl('');
                  setOpen(false);
                }}
                className={cn(
                  'flex size-9 items-center justify-center rounded-lg border transition',
                  !iconUrl && icon === opt.value
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-100',
                )}
              >
                {renderPresetIcon(opt.value, 'size-4')}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
            <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#2563EB] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1d4ed8]">
              <Upload className="size-3" />
              Upload Photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  readImageAsDataUrl(e.target.files?.[0], (url) => {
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
                const url = window.prompt('Paste icon / image URL', iconUrl);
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
              className="mt-1.5 w-full rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700 hover:bg-red-100"
            >
              Remove picture (use icon)
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function EditableSectionBody({
  element,
  settings,
  disabled = false,
  onUpdateProps,
  formFields = [],
  previewMode = 'desktop',
  onAddFormField,
  onUpdateFormField,
  onRemoveFormField,
  onMoveFormField,
}: EditableSectionBodyProps) {
  const [addFieldOpen, setAddFieldOpen] = useState(false);
  const isMobile = previewMode === 'mobile';

  const props = element.props ?? {};
  const appearanceStyle = getSectionAppearanceStyle(props, settings);
  const bgMode = str(props.sectionBgMode);
  const sectionBgImageUrl = str(props.sectionBgImageUrl);
  const bgOverlayColor = str(props.sectionBgOverlayColor, '#0f172a');
  const bgOverlayOpacity =
    typeof props.sectionBgOverlayOpacity === 'number'
      ? props.sectionBgOverlayOpacity
      : 0.45;

  const freeformBlocks = Array.isArray(props.freeformBlocks)
    ? (props.freeformBlocks as FreeformBlock[])
    : [];

  const setProp = (key: string, value: unknown, coalesce = false) => {
    onUpdateProps(
      { [key]: value },
      coalesce ? `el.${element.id}.${key}` : undefined,
    );
  };

  const primary = settings.primaryColor || '#252b69';
  const secondary = settings.secondaryColor || '#10165e';
  const accent = settings.accentColor || '#a3232d';

  const renderContent = () => {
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
        const rawButtons = arr<{ label?: string; href?: string }>(
          props.buttons,
        );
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
            className="relative overflow-hidden rounded-xl px-6 py-12 text-white md:py-16"
            style={{ backgroundColor: overlayColor }}
          >
            {bgImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bgImg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
            ) : null}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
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
                      onChange={(e) =>
                        setProp('ctaLabel', e.target.value, true)
                      }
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
                        onChange={(e) =>
                          setProp('ctaHref', e.target.value, true)
                        }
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
            className="relative overflow-hidden rounded-xl px-6 py-12 text-center text-white"
            style={{ backgroundColor: overlayColor }}
          >
            {bgImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bgImg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
            ) : null}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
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
                  value={
                    subtitle || '<p>Three core reasons people choose us</p>'
                  }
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
                        next[idx] = { ...next[idx], icon: nextIcon };
                        setProp('pillars', next);
                      }}
                      onChangeIconUrl={(nextUrl) => {
                        const next = [...pillars];
                        next[idx] = { ...next[idx], iconUrl: nextUrl };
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
                  value={
                    introBody || '<p>Numbers that speak for themselves.</p>'
                  }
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
              {stats.map((st, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'group/st relative flex flex-col items-center justify-center space-y-2 border-t border-slate-200/80 p-6 text-center sm:border-t-0 sm:border-l',
                    idx % 2 === 1 ? 'bg-[#f2f2f2]' : 'bg-[#f7f7f7]',
                  )}
                >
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
                      next[idx] = { ...next[idx], icon: nextIcon };
                      setProp('stats', next);
                    }}
                    onChangeIconUrl={(nextUrl) => {
                      const next = [...stats];
                      next[idx] = { ...next[idx], iconUrl: nextUrl };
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
              ))}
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
                                      isDark
                                        ? 'text-white/90'
                                        : 'text-slate-700',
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
                                    bullets: [
                                      ...blkBullets,
                                      'New bullet point',
                                    ],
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
                                      blocks: blocks.filter(
                                        (_, k) => k !== bIdx,
                                      ),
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
            className="relative overflow-hidden rounded-xl px-6 py-12 text-white"
            style={{ backgroundColor: overlayColor }}
          >
            {bgImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={bgImg}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                aria-hidden
              />
            ) : null}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: overlayColor,
                opacity: bgImg ? overlayOpacity : 1,
              }}
              aria-hidden
            />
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
                      onChange={(e) =>
                        setProp('ctaLabel', e.target.value, true)
                      }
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
                    No fields yet. Click <strong>+ Add Field</strong> above to
                    add inputs to this form.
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
                  onChange={(e) =>
                    setProp('contactEmail', e.target.value, true)
                  }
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
                  return (
                    <div
                      key={idx}
                      className="group/stp relative flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-5 pt-7 text-center shadow-sm"
                    >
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
                          next[idx] = { ...next[idx], icon: nextIcon };
                          setProp('steps', next);
                        }}
                        onChangeIconUrl={(nextUrl) => {
                          const next = [...steps];
                          next[idx] = { ...next[idx], iconUrl: nextUrl };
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
                {cards.map((card, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      'group/sc relative flex flex-col rounded-2xl border p-5',
                      isDark
                        ? 'border-white/15 bg-white/5 text-white'
                        : 'border-slate-200/80 bg-white text-slate-900 shadow-xs',
                    )}
                  >
                    <div className="mb-3 self-start">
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
                          next[idx] = { ...next[idx], icon: nextIcon };
                          setProp('cards', next);
                        }}
                        onChangeIconUrl={(nextUrl) => {
                          const next = [...cards];
                          next[idx] = { ...next[idx], iconUrl: nextUrl };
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
                ))}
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
                      onChange={(e) =>
                        setProp('ctaLabel', e.target.value, true)
                      }
                      placeholder="Optional bottom CTA"
                      className="min-w-[140px] bg-transparent text-center text-xs font-bold tracking-wider text-white uppercase placeholder:text-white/70 focus:outline-none"
                    />
                    {ctaLabel ? (
                      <input
                        type="text"
                        disabled={disabled}
                        value={ctaHref}
                        onPointerDown={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setProp('ctaHref', e.target.value, true)
                        }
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
            className="relative overflow-hidden rounded-xl px-6 py-12"
            style={{ backgroundColor: overlayColor }}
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
                      onChange={(e) =>
                        setProp('ctaLabel', e.target.value, true)
                      }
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
        return null;
    }
  };

  const isCompactStrip =
    typeof props.sectionMinHeight === 'number' &&
    props.sectionMinHeight > 0 &&
    props.sectionMinHeight <= 80;

  return (
    <div
      style={appearanceStyle}
      className={cn(
        'relative overflow-visible rounded-xl',
        isCompactStrip ? 'px-3 py-1.5' : 'p-2 md:p-3',
      )}
    >
      {bgMode === 'image' && sectionBgImageUrl ? (
        <div
          aria-hidden
          style={{
            backgroundColor: bgOverlayColor,
            opacity: bgOverlayOpacity,
          }}
          className="pointer-events-none absolute inset-0 rounded-xl"
        />
      ) : null}

      <div
        className="relative z-10"
        style={
          freeformBlocks.length > 0
            ? { minHeight: `${getFreeformMinHeight(freeformBlocks)}px` }
            : undefined
        }
      >
        {renderContent()}
        <FreeformObjectLayer
          blocks={freeformBlocks}
          editable={!disabled}
          overlay
          onChangeBlocks={(next) => setProp('freeformBlocks', next)}
        />
      </div>
    </div>
  );
}
