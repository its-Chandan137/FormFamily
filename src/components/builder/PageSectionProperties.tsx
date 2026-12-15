'use client';

import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  ImageInputField,
  readFileAsImageUrl,
} from '@/components/builder/ImageInputField';
import type { LayoutElement } from '@/types';

interface PageSectionPropertiesProps {
  element: LayoutElement;
  disabled?: boolean;
  onChangeProps: (
    nextProps: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
}

function str(val: unknown, fallback = ''): string {
  return typeof val === 'string' ? val : fallback;
}

function bool(val: unknown, fallback = false): boolean {
  return typeof val === 'boolean' ? val : fallback;
}

function arr<T = Record<string, unknown>>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function TextField({
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-[#17213D]">{label}</Label>
      <Input
        className="h-9 border-[#E5E9F2] text-sm"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  placeholder,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium text-[#17213D]">{label}</Label>
      <textarea
        className="min-h-20 w-full rounded-xl border border-[#E5E9F2] px-3 py-2 text-sm disabled:opacity-60"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function PageSectionProperties({
  element,
  disabled,
  onChangeProps,
}: PageSectionPropertiesProps) {
  const multiLogoInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingLogos, setUploadingLogos] = useState(false);
  const p = element.props ?? {};
  const setProp = (key: string, val: unknown, coalesce?: boolean) =>
    onChangeProps(
      { ...p, [key]: val },
      coalesce ? `el.${element.id}.${key}` : undefined,
    );

  switch (element.type) {
    case 'page_header':
      return (
        <div className="space-y-3">
          <TextField
            label="Brand name"
            value={str(p.brandName)}
            disabled={disabled}
            onChange={(v) => setProp('brandName', v, true)}
          />
          <TextField
            label="Tagline (optional)"
            value={str(p.tagline)}
            disabled={disabled}
            onChange={(v) => setProp('tagline', v, true)}
          />
          <ImageInputField
            label="Logo image"
            value={str(p.logoUrl)}
            disabled={disabled}
            onChange={(v) => setProp('logoUrl', v, true)}
          />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#17213D]">
              Background style
            </Label>
            <select
              className="h-9 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={str(p.backgroundStyle, 'light-gradient')}
              disabled={disabled}
              onChange={(e) => setProp('backgroundStyle', e.target.value)}
            >
              <option value="light-gradient">Light gradient</option>
              <option value="white">Solid white</option>
              <option value="dark">Primary dark</option>
            </select>
          </div>
          <TextField
            label="Optional header button label"
            value={str(p.ctaLabel)}
            placeholder="e.g. GET STARTED"
            disabled={disabled}
            onChange={(v) => setProp('ctaLabel', v, true)}
          />
          <TextField
            label="Header button link"
            value={str(p.ctaHref, '#apply')}
            disabled={disabled}
            onChange={(v) => setProp('ctaHref', v, true)}
          />
        </div>
      );

    case 'hero_banner':
      return (
        <div className="space-y-3">
          <TextField
            label="Headline (H1)"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextAreaField
            label="Hero description"
            value={str(p.body)}
            disabled={disabled}
            onChange={(v) => setProp('body', v, true)}
          />
          <TextField
            label="Primary CTA button label"
            value={str(p.ctaLabel)}
            disabled={disabled}
            onChange={(v) => setProp('ctaLabel', v, true)}
          />
          <TextField
            label="Primary CTA link / anchor"
            value={str(p.ctaHref, '#apply')}
            disabled={disabled}
            onChange={(v) => setProp('ctaHref', v, true)}
          />
          <TextField
            label="Crest / badge text"
            value={str(p.badgeText)}
            disabled={disabled}
            onChange={(v) => setProp('badgeText', v, true)}
          />
          <ImageInputField
            label="Crest / badge image"
            value={str(p.badgeUrl)}
            disabled={disabled}
            onChange={(v) => setProp('badgeUrl', v, true)}
          />
          <ImageInputField
            label="Background image"
            value={str(p.backgroundImageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('backgroundImageUrl', v, true)}
          />
          <TextField
            label="Overlay color"
            value={str(p.overlayColor, '#252b69')}
            disabled={disabled}
            onChange={(v) => setProp('overlayColor', v, true)}
          />
        </div>
      );

    case 'sticky_nav': {
      const links = arr<{ label?: string; href?: string }>(p.links);
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-[#E5E9F2] px-3 py-2.5">
            <span className="text-xs font-medium text-[#17213D]">
              Stick to top on scroll
            </span>
            <Switch
              checked={bool(p.sticky, true)}
              disabled={disabled}
              onCheckedChange={(c) => setProp('sticky', c)}
            />
          </div>
          <TextField
            label="Bar background color"
            value={str(p.backgroundColor, '#10165e')}
            disabled={disabled}
            onChange={(v) => setProp('backgroundColor', v, true)}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#17213D]">
                Navigation buttons
              </Label>
              <button
                type="button"
                disabled={disabled}
                className="text-xs font-medium text-[#5945F5] hover:underline"
                onClick={() =>
                  setProp('links', [
                    ...links,
                    { label: 'NEW LINK', href: '#apply' },
                  ])
                }
              >
                + Add button
              </button>
            </div>
            {links.map((l, idx) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-lg border border-[#E5E9F2] p-2.5"
              >
                <div className="flex items-center gap-1.5">
                  <Input
                    className="h-8 text-xs"
                    value={l.label ?? ''}
                    placeholder="Label"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...links];
                      next[idx] = { ...l, label: e.target.value };
                      setProp('links', next, true);
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled}
                    onClick={() =>
                      setProp(
                        'links',
                        links.filter((_, i) => i !== idx),
                      )
                    }
                  >
                    <Trash2 className="size-3.5 text-red-500" />
                  </Button>
                </div>
                <Input
                  className="h-8 text-xs"
                  value={l.href ?? ''}
                  placeholder="#section-id"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...l, href: e.target.value };
                    setProp('links', next, true);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'banner_cta':
      return (
        <div className="space-y-3">
          <TextField
            label="Section anchor ID (optional)"
            value={str(p.anchorId)}
            placeholder="e.g. challenges or overview"
            disabled={disabled}
            onChange={(v) => setProp('anchorId', v, true)}
          />
          <TextField
            label="Heading"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextField
            label="Subtitle (optional)"
            value={str(p.subtitle)}
            disabled={disabled}
            onChange={(v) => setProp('subtitle', v, true)}
          />
          <TextAreaField
            label="Body copy (optional)"
            value={str(p.body)}
            disabled={disabled}
            onChange={(v) => setProp('body', v, true)}
          />
          <TextField
            label="CTA button label (optional)"
            value={str(p.ctaLabel)}
            disabled={disabled}
            onChange={(v) => setProp('ctaLabel', v, true)}
          />
          <TextField
            label="CTA button link"
            value={str(p.ctaHref, '#apply')}
            disabled={disabled}
            onChange={(v) => setProp('ctaHref', v, true)}
          />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#17213D]">Tone</Label>
            <select
              className="h-9 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={str(p.tone, 'light')}
              disabled={disabled}
              onChange={(e) => setProp('tone', e.target.value)}
            >
              <option value="light">Light background</option>
              <option value="dark">Dark navy background</option>
            </select>
          </div>
          <TextField
            label="Background color"
            value={str(p.backgroundColor)}
            placeholder="#252b69 or #f3f4f6"
            disabled={disabled}
            onChange={(v) => setProp('backgroundColor', v, true)}
          />
          <ImageInputField
            label="Background image (optional)"
            value={str(p.backgroundImageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('backgroundImageUrl', v, true)}
          />
        </div>
      );

    case 'split_feature': {
      const bullets = arr<string>(p.bullets);
      const features = arr<{ title?: string; description?: string }>(
        p.features,
      );
      const buttons = arr<{ label?: string; href?: string; videoUrl?: string }>(
        p.buttons,
      );
      return (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#17213D]">
              Image position
            </Label>
            <select
              className="h-9 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={str(p.imagePosition, 'left')}
              disabled={disabled}
              onChange={(e) => setProp('imagePosition', e.target.value)}
            >
              <option value="left">Image Left / Content Right</option>
              <option value="right">Content Left / Image Right</option>
            </select>
          </div>
          <ImageInputField
            label="Section image"
            value={str(p.imageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('imageUrl', v, true)}
          />
          <TextField
            label="Eyebrow badge (optional)"
            value={str(p.eyebrow)}
            placeholder="e.g. QUICK FACTS"
            disabled={disabled}
            onChange={(v) => setProp('eyebrow', v, true)}
          />
          <TextField
            label="Heading"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextAreaField
            label="Lead paragraph (optional)"
            value={str(p.leadText)}
            disabled={disabled}
            onChange={(v) => setProp('leadText', v, true)}
          />
          <TextAreaField
            label="Bullet points (one per line)"
            value={bullets.join('\n')}
            disabled={disabled}
            onChange={(v) => setProp('bullets', v.split('\n'), true)}
          />
          {features.length > 0 ? (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-[#17213D]">
                Feature blocks ({features.length})
              </Label>
              {features.map((feat, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-lg border border-[#E5E9F2] p-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <Input
                      className="h-8 flex-1 text-xs font-semibold"
                      value={feat.title ?? ''}
                      placeholder="Feature title"
                      disabled={disabled}
                      onChange={(e) => {
                        const next = [...features];
                        next[idx] = { ...feat, title: e.target.value };
                        setProp('features', next, true);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled}
                      aria-label={`Remove feature block ${idx + 1}`}
                      title="Remove feature block"
                      onClick={() =>
                        setProp(
                          'features',
                          features.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      <Trash2 className="size-3.5 text-red-500" />
                    </Button>
                  </div>
                  <textarea
                    className="min-h-14 w-full rounded-md border border-[#E5E9F2] px-2 py-1 text-xs"
                    value={feat.description ?? ''}
                    placeholder="Description"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...features];
                      next[idx] = { ...feat, description: e.target.value };
                      setProp('features', next, true);
                    }}
                  />
                </div>
              ))}
            </div>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full"
            disabled={disabled}
            onClick={() =>
              setProp('features', [
                ...features,
                { title: 'NEW FEATURE', description: 'Describe this benefit.' },
              ])
            }
          >
            <Plus className="mr-1 size-3.5" /> Add feature block
          </Button>
          <TextField
            label="Closing note (optional)"
            value={str(p.closingNote)}
            disabled={disabled}
            onChange={(v) => setProp('closingNote', v, true)}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#17213D]">
                Action buttons
              </Label>
              <button
                type="button"
                disabled={disabled}
                className="text-xs font-medium text-[#5945F5] hover:underline"
                onClick={() =>
                  setProp('buttons', [
                    ...buttons,
                    { label: 'LEARN MORE', href: '#apply', videoUrl: '' },
                  ])
                }
              >
                + Add button
              </button>
            </div>
            {buttons.map((b, idx) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-lg border border-[#E5E9F2] p-2"
              >
                <div className="flex items-center gap-1.5">
                  <Input
                    className="h-8 text-xs"
                    value={b.label ?? ''}
                    placeholder="Button label"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...buttons];
                      next[idx] = { ...b, label: e.target.value };
                      setProp('buttons', next, true);
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled}
                    onClick={() =>
                      setProp(
                        'buttons',
                        buttons.filter((_, i) => i !== idx),
                      )
                    }
                  >
                    <Trash2 className="size-3.5 text-red-500" />
                  </Button>
                </div>
                <Input
                  className="h-8 text-xs"
                  value={b.href ?? ''}
                  placeholder="Link (#apply or https://...)"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...buttons];
                    next[idx] = { ...b, href: e.target.value };
                    setProp('buttons', next, true);
                  }}
                />
                <Input
                  className="h-8 text-xs"
                  value={b.videoUrl ?? ''}
                  placeholder="Video embed URL (optional modal)"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...buttons];
                    next[idx] = { ...b, videoUrl: e.target.value };
                    setProp('buttons', next, true);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'testimonial':
      return (
        <div className="space-y-3">
          <TextField
            label="Top section heading (optional)"
            value={str(p.eyebrowHeading)}
            disabled={disabled}
            onChange={(v) => setProp('eyebrowHeading', v, true)}
          />
          <TextField
            label="Top section subtitle (optional)"
            value={str(p.eyebrowSubtitle)}
            disabled={disabled}
            onChange={(v) => setProp('eyebrowSubtitle', v, true)}
          />
          <TextAreaField
            label="Quote"
            value={str(p.quote)}
            disabled={disabled}
            onChange={(v) => setProp('quote', v, true)}
          />
          <TextField
            label="Attribution (name & role)"
            value={str(p.attribution)}
            disabled={disabled}
            onChange={(v) => setProp('attribution', v, true)}
          />
          <ImageInputField
            label="Side photo"
            value={str(p.imageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('imageUrl', v, true)}
          />
        </div>
      );

    case 'icon_pillars': {
      const pillars = arr<{
        icon?: string;
        iconUrl?: string;
        title?: string;
        description?: string;
      }>(p.pillars);
      const defaultPillarIcons = [
        { value: 'clock', label: 'Clock / Time' },
        { value: 'heart', label: 'Heart / Stress Relief' },
        { value: 'dollar', label: 'Dollar / Savings' },
        { value: 'award', label: 'Award / Excellence' },
        { value: 'chart', label: 'Bar chart / Results' },
        { value: 'graduation', label: 'Graduation cap' },
        { value: 'users', label: 'Students / Family' },
        { value: 'check', label: 'Checkmark / Verified' },
        { value: 'shield', label: 'Shield / Trust' },
      ];
      return (
        <div className="space-y-3">
          <TextField
            label="Heading"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextAreaField
            label="Subtitle"
            value={str(p.subtitle)}
            disabled={disabled}
            onChange={(v) => setProp('subtitle', v, true)}
          />
          <ImageInputField
            label="Background image"
            value={str(p.backgroundImageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('backgroundImageUrl', v, true)}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#17213D]">
                Pillars ({pillars.length})
              </Label>
              <button
                type="button"
                disabled={disabled}
                className="text-xs font-medium text-[#2563EB] hover:underline"
                onClick={() =>
                  setProp('pillars', [
                    ...pillars,
                    {
                      icon: 'award',
                      iconUrl: '',
                      title: 'NEW PILLAR',
                      description: '',
                    },
                  ])
                }
              >
                + Add pillar
              </button>
            </div>
            {pillars.map((pillar, idx) => {
              const hasPhoto = Boolean(pillar.iconUrl?.trim());
              return (
                <div
                  key={idx}
                  className="space-y-2 rounded-lg border border-[#E5E9F2] p-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <Input
                      className="h-8 flex-1 text-xs font-semibold"
                      value={pillar.title ?? ''}
                      placeholder="Pillar title"
                      disabled={disabled}
                      onChange={(e) => {
                        const next = [...pillars];
                        next[idx] = { ...pillar, title: e.target.value };
                        setProp('pillars', next, true);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled}
                      aria-label={`Remove pillar ${idx + 1}`}
                      title="Remove pillar"
                      onClick={() =>
                        setProp(
                          'pillars',
                          pillars.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      <Trash2 className="size-3.5 text-red-500" />
                    </Button>
                  </div>
                  <Input
                    className="h-8 text-xs"
                    value={pillar.description ?? ''}
                    placeholder="Optional description"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...pillars];
                      next[idx] = { ...pillar, description: e.target.value };
                      setProp('pillars', next, true);
                    }}
                  />
                  <div className="space-y-1">
                    <Label className="text-[11px] font-medium text-[#4B587C]">
                      Default icon
                    </Label>
                    <select
                      className="h-8 w-full rounded-md border border-[#E5E9F2] bg-white px-2 text-xs text-[#17213D]"
                      value={hasPhoto ? 'custom' : pillar.icon || 'award'}
                      disabled={disabled}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'custom') return;
                        const next = [...pillars];
                        next[idx] = {
                          ...pillar,
                          icon: val,
                          iconUrl: '',
                        };
                        setProp('pillars', next);
                      }}
                    >
                      {hasPhoto ? (
                        <option value="custom">
                          Uploaded / custom photo (active)
                        </option>
                      ) : null}
                      {defaultPillarIcons.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <ImageInputField
                    label="Photo / custom icon image"
                    value={pillar.iconUrl ?? ''}
                    disabled={disabled}
                    onChange={(v) => {
                      const next = [...pillars];
                      next[idx] = { ...pillar, iconUrl: v };
                      setProp('pillars', next, true);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'stats_grid': {
      const stats = arr<{
        icon?: string;
        iconUrl?: string;
        value?: string;
        description?: string;
      }>(p.stats);
      const defaultLogoOptions = [
        { value: 'icon:award', label: 'Award badge (icon)' },
        { value: 'icon:chart', label: 'Bar chart (icon)' },
        { value: 'icon:dollar', label: 'Dollar / Financial (icon)' },
        { value: 'icon:graduation', label: 'Graduation cap (icon)' },
        { value: 'icon:users', label: 'Students / Family (icon)' },
        { value: 'icon:clock', label: 'Time saved (icon)' },
        { value: 'icon:check', label: 'Checkmark (icon)' },
        {
          value: 'img:/images/jsoc/stat-college-choices.png',
          label: 'College campus (illustration)',
        },
        {
          value: 'img:/images/jsoc/stat-program-helped.png',
          label: 'Analytics & growth (illustration)',
        },
        {
          value: 'img:/images/jsoc/stat-financial-aid.png',
          label: 'Financial aid (illustration)',
        },
      ];
      return (
        <div className="space-y-3">
          <TextField
            label="Intro card title"
            value={str(p.introTitle)}
            disabled={disabled}
            onChange={(v) => setProp('introTitle', v, true)}
          />
          <TextAreaField
            label="Intro card body"
            value={str(p.introBody)}
            disabled={disabled}
            onChange={(v) => setProp('introBody', v, true)}
          />
          <TextField
            label="Intro footnote"
            value={str(p.introFootnote)}
            disabled={disabled}
            onChange={(v) => setProp('introFootnote', v, true)}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#17213D]">
                Stat cards
              </Label>
              <button
                type="button"
                disabled={disabled}
                className="text-xs font-medium text-[#2563EB] hover:underline"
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
              >
                + Add stat
              </button>
            </div>
            {stats.map((st, idx) => {
              const selectedPreset = st.iconUrl
                ? defaultLogoOptions.some(
                    (o) => o.value === `img:${st.iconUrl}`,
                  )
                  ? `img:${st.iconUrl}`
                  : 'custom'
                : `icon:${st.icon || 'award'}`;
              return (
                <div
                  key={idx}
                  className="space-y-2 rounded-lg border border-[#E5E9F2] p-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <Input
                      className="h-8 text-xs font-bold"
                      value={st.value ?? ''}
                      placeholder="e.g. 96%"
                      disabled={disabled}
                      onChange={(e) => {
                        const next = [...stats];
                        next[idx] = { ...st, value: e.target.value };
                        setProp('stats', next, true);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled}
                      onClick={() =>
                        setProp(
                          'stats',
                          stats.filter((_, i) => i !== idx),
                        )
                      }
                    >
                      <Trash2 className="size-3.5 text-red-500" />
                    </Button>
                  </div>
                  <Input
                    className="h-8 text-xs"
                    value={st.description ?? ''}
                    placeholder="Stat description"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...stats];
                      next[idx] = { ...st, description: e.target.value };
                      setProp('stats', next, true);
                    }}
                  />
                  <div className="space-y-1">
                    <Label className="text-[11px] font-medium text-[#4B587C]">
                      Default logo / icon
                    </Label>
                    <select
                      className="h-8 w-full rounded-md border border-[#E5E9F2] bg-white px-2 text-xs text-[#17213D]"
                      value={selectedPreset}
                      disabled={disabled}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = [...stats];
                        if (val.startsWith('icon:')) {
                          next[idx] = {
                            ...st,
                            icon: val.slice(5),
                            iconUrl: '',
                          };
                        } else if (val.startsWith('img:')) {
                          next[idx] = {
                            ...st,
                            iconUrl: val.slice(4),
                          };
                        }
                        setProp('stats', next);
                      }}
                    >
                      {defaultLogoOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                      {selectedPreset === 'custom' ? (
                        <option value="custom">Custom uploaded image</option>
                      ) : null}
                    </select>
                  </div>
                  <ImageInputField
                    label="Or upload / paste custom image"
                    value={st.iconUrl ?? ''}
                    disabled={disabled}
                    onChange={(v) => {
                      const next = [...stats];
                      next[idx] = { ...st, iconUrl: v };
                      setProp('stats', next, true);
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    case 'logo_strip': {
      const logos = arr<{ name?: string; imageUrl?: string }>(p.logos);
      const updateLogos = (
        nextLogos: { name?: string; imageUrl?: string }[],
        coalesce?: boolean,
      ) => {
        // Switching to/editing individual sponsor items should supersede the static combined banner
        onChangeProps(
          { ...p, bannerImageUrl: '', logos: nextLogos },
          coalesce ? `el.${element.id}.logos` : undefined,
        );
      };

      const handleMultiLogoUpload = async (
        e: React.ChangeEvent<HTMLInputElement>,
      ) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = '';
        if (files.length === 0) return;
        setUploadingLogos(true);
        try {
          const uploaded = await Promise.all(
            files.map(async (file) => {
              const imageUrl = await readFileAsImageUrl(file);
              const cleanName = file.name
                .replace(/\.[^/.]+$/, '')
                .replace(/[-_]+/g, ' ')
                .trim();
              return {
                name: cleanName || 'Sponsor',
                imageUrl,
              };
            }),
          );
          updateLogos([...logos, ...uploaded]);
        } finally {
          setUploadingLogos(false);
        }
      };

      const moveLogo = (idx: number, direction: 'up' | 'down') => {
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= logos.length) return;
        const next = [...logos];
        const [item] = next.splice(idx, 1);
        next.splice(target, 0, item);
        updateLogos(next);
      };

      return (
        <div className="space-y-3">
          <TextField
            label="Heading"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextField
            label="Subtitle"
            value={str(p.subtitle)}
            disabled={disabled}
            onChange={(v) => setProp('subtitle', v, true)}
          />
          <ImageInputField
            label="Combined banner image (optional)"
            value={str(p.bannerImageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('bannerImageUrl', v, true)}
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label className="text-xs font-medium text-[#17213D]">
                Sponsor pictures &amp; logos ({logos.length})
              </Label>
              <div className="flex items-center gap-2">
                <input
                  ref={multiLogoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  disabled={disabled || uploadingLogos}
                  onChange={handleMultiLogoUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1 border-[#E5E9F2] px-2 text-xs"
                  disabled={disabled || uploadingLogos}
                  onClick={() => multiLogoInputRef.current?.click()}
                >
                  <Upload className="size-3" aria-hidden />
                  {uploadingLogos ? 'Uploading…' : 'Upload multiple'}
                </Button>
                <button
                  type="button"
                  disabled={disabled}
                  className="text-xs font-medium text-[#5945F5] hover:underline"
                  onClick={() =>
                    updateLogos([
                      ...logos,
                      { name: 'New Sponsor', imageUrl: '' },
                    ])
                  }
                >
                  + Add sponsor
                </button>
              </div>
            </div>
            {logos.map((logo, idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-[#E5E9F2] p-2.5"
              >
                <div className="flex items-center gap-1">
                  <Input
                    className="h-8 flex-1 text-xs"
                    value={logo.name ?? ''}
                    placeholder="Sponsor / partner name"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...logos];
                      next[idx] = { ...logo, name: e.target.value };
                      updateLogos(next, true);
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled || idx === 0}
                    onClick={() => moveLogo(idx, 'up')}
                    aria-label="Move sponsor up"
                    title="Move up"
                  >
                    <ArrowUp className="size-3.5 text-[#75809A]" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled || idx === logos.length - 1}
                    onClick={() => moveLogo(idx, 'down')}
                    aria-label="Move sponsor down"
                    title="Move down"
                  >
                    <ArrowDown className="size-3.5 text-[#75809A]" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled}
                    onClick={() =>
                      updateLogos(logos.filter((_, i) => i !== idx))
                    }
                    aria-label="Remove sponsor"
                    title="Remove"
                  >
                    <Trash2 className="size-3.5 text-red-500" />
                  </Button>
                </div>
                <ImageInputField
                  label="Sponsor picture"
                  value={logo.imageUrl ?? ''}
                  disabled={disabled}
                  onChange={(v) => {
                    const next = [...logos];
                    next[idx] = { ...logo, imageUrl: v };
                    updateLogos(next, true);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'content_columns': {
      const columns = arr<{
        heading?: string;
        blocks?: { subheading?: string; text?: string; bullets?: string[] }[];
        footnote?: string;
      }>(p.columns);
      return (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#17213D]">Tone</Label>
            <select
              className="h-9 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={str(p.tone, 'dark')}
              disabled={disabled}
              onChange={(e) => setProp('tone', e.target.value)}
            >
              <option value="dark">Dark navy background</option>
              <option value="light">Light gray background</option>
            </select>
          </div>
          {columns.map((col, cIdx) => (
            <div
              key={cIdx}
              className="space-y-2 rounded-xl border border-[#E5E9F2] p-3"
            >
              <Label className="text-xs font-semibold text-[#5945F5]">
                Column {cIdx + 1}
              </Label>
              <Input
                className="h-8 text-xs font-semibold"
                value={col.heading ?? ''}
                placeholder="Column heading"
                disabled={disabled}
                onChange={(e) => {
                  const next = [...columns];
                  next[cIdx] = { ...col, heading: e.target.value };
                  setProp('columns', next, true);
                }}
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] font-medium text-[#4B587C]">
                    Text blocks ({(col.blocks ?? []).length})
                  </Label>
                  <button
                    type="button"
                    disabled={disabled}
                    className="text-xs font-medium text-[#2563EB] hover:underline"
                    onClick={() => {
                      const nextCols = [...columns];
                      nextCols[cIdx] = {
                        ...col,
                        blocks: [
                          ...(col.blocks ?? []),
                          { subheading: '', text: '', bullets: [] },
                        ],
                      };
                      setProp('columns', nextCols);
                    }}
                  >
                    + Add text block
                  </button>
                </div>
                {(col.blocks ?? []).map((blk, bIdx) => (
                  <div
                    key={bIdx}
                    className="space-y-1.5 rounded-lg border border-[#E5E9F2] bg-[#FBFCFE] p-2"
                  >
                    <div className="flex items-center gap-1.5">
                      <Input
                        className="h-8 flex-1 bg-white text-xs"
                        value={blk.subheading ?? ''}
                        placeholder="Block subheading (optional)"
                        disabled={disabled}
                        onChange={(e) => {
                          const nextCols = [...columns];
                          const nextBlocks = [...(col.blocks ?? [])];
                          nextBlocks[bIdx] = {
                            ...blk,
                            subheading: e.target.value,
                          };
                          nextCols[cIdx] = { ...col, blocks: nextBlocks };
                          setProp('columns', nextCols, true);
                        }}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={disabled}
                        aria-label={`Remove text block ${bIdx + 1}`}
                        title="Remove text block"
                        onClick={() => {
                          const nextCols = [...columns];
                          nextCols[cIdx] = {
                            ...col,
                            blocks: (col.blocks ?? []).filter(
                              (_, i) => i !== bIdx,
                            ),
                          };
                          setProp('columns', nextCols);
                        }}
                      >
                        <Trash2 className="size-3.5 text-red-500" />
                      </Button>
                    </div>
                    <textarea
                      className="min-h-14 w-full rounded-md border border-[#E5E9F2] bg-white px-2 py-1 text-xs"
                      value={blk.text ?? ''}
                      placeholder="Paragraph text"
                      disabled={disabled}
                      onChange={(e) => {
                        const nextCols = [...columns];
                        const nextBlocks = [...(col.blocks ?? [])];
                        nextBlocks[bIdx] = { ...blk, text: e.target.value };
                        nextCols[cIdx] = { ...col, blocks: nextBlocks };
                        setProp('columns', nextCols, true);
                      }}
                    />
                    <textarea
                      className="min-h-12 w-full rounded-md border border-[#E5E9F2] bg-white px-2 py-1 text-xs"
                      value={(blk.bullets ?? []).join('\n')}
                      placeholder="Bullets (one per line, optional)"
                      disabled={disabled}
                      onChange={(e) => {
                        const nextCols = [...columns];
                        const nextBlocks = [...(col.blocks ?? [])];
                        nextBlocks[bIdx] = {
                          ...blk,
                          bullets: e.target.value.split('\n'),
                        };
                        nextCols[cIdx] = { ...col, blocks: nextBlocks };
                        setProp('columns', nextCols, true);
                      }}
                    />
                  </div>
                ))}
              </div>
              <Input
                className="h-8 text-xs"
                value={col.footnote ?? ''}
                placeholder="Footnote (optional)"
                disabled={disabled}
                onChange={(e) => {
                  const next = [...columns];
                  next[cIdx] = { ...col, footnote: e.target.value };
                  setProp('columns', next, true);
                }}
              />
            </div>
          ))}
        </div>
      );
    }

    case 'accordion': {
      const items = arr<{
        title?: string;
        intro?: string;
        bullets?: string[];
      }>(p.items);
      return (
        <div className="space-y-3">
          <TextField
            label="Section heading (optional)"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#17213D]">Tone</Label>
            <select
              className="h-9 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={str(p.tone, 'dark')}
              disabled={disabled}
              onChange={(e) => setProp('tone', e.target.value)}
            >
              <option value="dark">Dark navy background</option>
              <option value="light">White background</option>
            </select>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#17213D]">
                Accordion items
              </Label>
              <button
                type="button"
                disabled={disabled}
                className="text-xs font-medium text-[#5945F5] hover:underline"
                onClick={() =>
                  setProp('items', [
                    ...items,
                    {
                      title: 'NEW ITEM',
                      intro: 'Details about this service.',
                      bullets: [],
                    },
                  ])
                }
              >
                + Add item
              </button>
            </div>
            {items.map((item, idx) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-lg border border-[#E5E9F2] p-2.5"
              >
                <div className="flex items-center gap-1.5">
                  <Input
                    className="h-8 text-xs font-semibold"
                    value={item.title ?? ''}
                    placeholder="Title"
                    disabled={disabled}
                    onChange={(e) => {
                      const next = [...items];
                      next[idx] = { ...item, title: e.target.value };
                      setProp('items', next, true);
                    }}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    disabled={disabled}
                    onClick={() =>
                      setProp(
                        'items',
                        items.filter((_, i) => i !== idx),
                      )
                    }
                  >
                    <Trash2 className="size-3.5 text-red-500" />
                  </Button>
                </div>
                <textarea
                  className="min-h-14 w-full rounded-md border border-[#E5E9F2] px-2 py-1 text-xs"
                  value={item.intro ?? ''}
                  placeholder="Intro paragraph"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, intro: e.target.value };
                    setProp('items', next, true);
                  }}
                />
                <textarea
                  className="min-h-14 w-full rounded-md border border-[#E5E9F2] px-2 py-1 text-xs"
                  value={(item.bullets ?? []).join('\n')}
                  placeholder="Bullets (one per line)"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = {
                      ...item,
                      bullets: e.target.value.split('\n'),
                    };
                    setProp('items', next, true);
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      );
    }

    case 'form_section':
      return (
        <div className="space-y-3">
          <TextField
            label="Anchor ID"
            value={str(p.anchorId, 'apply')}
            disabled={disabled}
            onChange={(v) => setProp('anchorId', v, true)}
          />
          <TextField
            label="Form section heading"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextField
            label="Urgency note (optional)"
            value={str(p.urgencyNote)}
            disabled={disabled}
            onChange={(v) => setProp('urgencyNote', v, true)}
          />
          <TextField
            label="Subheading"
            value={str(p.subheading)}
            disabled={disabled}
            onChange={(v) => setProp('subheading', v, true)}
          />
          <TextAreaField
            label="Intro instructions"
            value={str(p.introText)}
            disabled={disabled}
            onChange={(v) => setProp('introText', v, true)}
          />
          <TextField
            label="Submit button label"
            value={str(p.submitLabel, 'Submit')}
            disabled={disabled}
            onChange={(v) => setProp('submitLabel', v, true)}
          />
          <TextAreaField
            label="Footer disclaimer"
            value={str(p.disclaimerText)}
            disabled={disabled}
            onChange={(v) => setProp('disclaimerText', v, true)}
          />
          <TextField
            label="Contact email bar"
            value={str(p.contactEmail)}
            disabled={disabled}
            onChange={(v) => setProp('contactEmail', v, true)}
          />
        </div>
      );

    case 'trust_donate':
      return (
        <div className="space-y-3">
          <TextField
            label="Heading"
            value={str(p.heading)}
            disabled={disabled}
            onChange={(v) => setProp('heading', v, true)}
          />
          <TextAreaField
            label="Tax-exempt / legal subtext"
            value={str(p.subtext)}
            disabled={disabled}
            onChange={(v) => setProp('subtext', v, true)}
          />
          <TextField
            label="Button label"
            value={str(p.ctaLabel)}
            disabled={disabled}
            onChange={(v) => setProp('ctaLabel', v, true)}
          />
          <TextField
            label="Button URL"
            value={str(p.ctaHref)}
            disabled={disabled}
            onChange={(v) => setProp('ctaHref', v, true)}
          />
          <ImageInputField
            label="Background image"
            value={str(p.backgroundImageUrl)}
            disabled={disabled}
            onChange={(v) => setProp('backgroundImageUrl', v, true)}
          />
        </div>
      );

    case 'site_footer': {
      const addressLines = arr<string>(p.addressLines);
      const links = arr<{ label?: string; href?: string }>(p.links);
      return (
        <div className="space-y-3">
          <TextField
            label="Organization name"
            value={str(p.brandName)}
            disabled={disabled}
            onChange={(v) => setProp('brandName', v, true)}
          />
          <ImageInputField
            label="Footer logo image"
            value={str(p.logoUrl)}
            disabled={disabled}
            onChange={(v) => setProp('logoUrl', v, true)}
          />
          <TextAreaField
            label="Address & contact lines (one per line)"
            value={addressLines.join('\n')}
            disabled={disabled}
            onChange={(v) => setProp('addressLines', v.split('\n'), true)}
          />
          <TextField
            label="Newsletter heading"
            value={str(p.newsletterHeading, 'JOIN OUR MISSION')}
            disabled={disabled}
            onChange={(v) => setProp('newsletterHeading', v, true)}
          />
          <div className="flex items-center justify-between rounded-xl border border-[#E5E9F2] px-3 py-2.5">
            <span className="text-xs font-medium text-[#17213D]">
              Show newsletter signup
            </span>
            <Switch
              checked={bool(p.showNewsletter, true)}
              disabled={disabled}
              onCheckedChange={(c) => setProp('showNewsletter', c)}
            />
          </div>
          <TextField
            label="Copyright bar"
            value={str(p.copyrightText)}
            disabled={disabled}
            onChange={(v) => setProp('copyrightText', v, true)}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium text-[#17213D]">
                Footer links
              </Label>
              <button
                type="button"
                disabled={disabled}
                className="text-xs font-medium text-[#5945F5] hover:underline"
                onClick={() =>
                  setProp('links', [...links, { label: 'Link', href: '#' }])
                }
              >
                + Add link
              </button>
            </div>
            {links.map((l, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <Input
                  className="h-8 text-xs"
                  value={l.label ?? ''}
                  placeholder="Label"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...l, label: e.target.value };
                    setProp('links', next, true);
                  }}
                />
                <Input
                  className="h-8 text-xs"
                  value={l.href ?? ''}
                  placeholder="#href"
                  disabled={disabled}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...l, href: e.target.value };
                    setProp('links', next, true);
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  disabled={disabled}
                  onClick={() =>
                    setProp(
                      'links',
                      links.filter((_, i) => i !== idx),
                    )
                  }
                >
                  <Trash2 className="size-3.5 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    default:
      return null;
  }
}
