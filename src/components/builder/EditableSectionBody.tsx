'use client';

import React, { useState } from 'react';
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
import {
  FreeformObjectLayer,
  getFreeformMinHeight,
} from './FreeformObjectLayer';
import { str, type EditableSectionRenderContext } from './sections/shared';
import { renderHeaderHeroSection } from './sections/headerHeroSections';
import { renderContentProofSection } from './sections/contentProofSections';
import { renderFormFooterCardSection } from './sections/formFooterCardsSections';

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
  const hasCustomBg = Boolean(
    (bgMode === 'solid' && str(props.sectionBgColor)) ||
    (bgMode === 'gradient' && str(props.sectionBgGradient)) ||
    (bgMode === 'image' && sectionBgImageUrl),
  );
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

  const ctx: EditableSectionRenderContext = {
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
  };

  const renderContent = () =>
    renderHeaderHeroSection(ctx) ??
    renderContentProofSection(ctx) ??
    renderFormFooterCardSection(ctx) ??
    null;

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
        className={cn(
          'relative z-10',
          hasCustomBg && '[&>*]:!bg-transparent [&>*]:!bg-none',
        )}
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
