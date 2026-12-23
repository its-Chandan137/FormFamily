'use client';

import React, { useMemo, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Lock,
  Maximize2,
  Minimize2,
  Monitor,
  Plus,
  Redo2,
  Smartphone,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  getElementDisplayLabel,
  isPageSectionType,
  SECTION_CATEGORIES,
  SECTION_REGISTRY,
} from '@/lib/builder/sections';
import { SectionInlineToolbar } from '@/components/builder/SectionInlineToolbar';
import { EditableSectionBody } from '@/components/builder/EditableSectionBody';
import { PageSectionRenderer } from '@/components/renderer/PageSectionRenderer';
import {
  buildAiCopyPrompt,
  extractActivePageSections,
} from '@/lib/builder/promptHelp';
import { ThemeAndMotionPicker } from '@/components/builder/ThemeAndMotionPicker';
import { FieldTypeIcon } from '@/components/shared/FieldTypeIcon';
import type {
  FieldType,
  FormContent,
  FormRecord,
  LayoutElement,
  OwnField,
  ResolvedField,
  ResolvedForm,
  ResolvedItem,
  SectionCategory,
} from '@/types';
import {
  getItemId,
  isOwnCanvasItem,
  resolvedItemLabel,
} from '@/lib/builder/helpers';

function SectionBottomResizeHandle({
  disabled,
  currentHeight,
  onPreviewHeight,
  onCommitHeight,
  onResetHeight,
}: {
  disabled?: boolean;
  currentHeight: number;
  onPreviewHeight: (h: number | null) => void;
  onCommitHeight: (h: number) => void;
  onResetHeight: () => void;
}) {
  const [draggingHeight, setDraggingHeight] = useState<number | null>(null);

  if (disabled) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const card = e.currentTarget.previousElementSibling as HTMLElement | null;
    const measured = card ? card.getBoundingClientRect().height : 120;
    const startHeight =
      currentHeight > 0 ? currentHeight : Math.round(measured);
    const startY = e.clientY;
    let latest = startHeight;

    setDraggingHeight(startHeight);
    onPreviewHeight(startHeight);

    const onMove = (ev: PointerEvent) => {
      const dy = ev.clientY - startY;
      latest = Math.max(32, Math.min(900, Math.round(startHeight + dy)));
      setDraggingHeight(latest);
      onPreviewHeight(latest);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setDraggingHeight(null);
      onPreviewHeight(null);
      onCommitHeight(latest);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onResetHeight();
      }}
      title="Drag up/down to resize section height (double-click to reset to auto)"
      className="group/resize relative flex h-2.5 cursor-ns-resize items-center justify-center rounded-b-2xl transition-colors hover:bg-[#EFF6FF]"
    >
      <span className="h-1 w-12 rounded-full bg-slate-300 transition-colors group-hover/resize:bg-[#2563EB]" />
      {draggingHeight !== null ? (
        <span className="pointer-events-none absolute -top-6 rounded bg-[#0F172A] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
          {draggingHeight}px
        </span>
      ) : null}
    </div>
  );
}

function DropSlot({
  id,
  active,
  overId,
}: {
  id: string;
  active: boolean;
  overId: string | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id, data: { type: 'slot' } });
  const show = active && (isOver || overId === id);
  return (
    <div
      ref={setNodeRef}
      className={cn(
        'relative transition-all',
        active ? 'my-0.5 h-4' : '-my-0.5 h-1',
      )}
      aria-hidden
    >
      <div
        className={cn(
          'absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 rounded-full transition-all',
          show ? 'bg-[#2563EB] opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}

function FieldPreview({
  item,
  settings,
  previewMode,
}: {
  item: ResolvedItem;
  settings: FormContent['settings'];
  previewMode: 'desktop' | 'mobile';
}) {
  if (item.kind === 'element') {
    const el = item.element;
    if (el.type === 'heading') {
      return (
        <div className="dark:text-foreground text-lg font-semibold text-[#17213D]">
          {String(el.props.text ?? 'Heading')}
        </div>
      );
    }
    if (el.type === 'richtext') {
      return (
        <div
          className="prose prose-sm dark:text-muted-foreground max-w-none text-[#4B587C]"
          dangerouslySetInnerHTML={{
            __html: String(el.props.html ?? '<p>Add some text...</p>'),
          }}
        />
      );
    }
    if (el.type === 'divider') return <hr className="border-[#E5E9F2]" />;
    if (el.type === 'logo') {
      const src = String(el.props.src ?? '');
      return src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={String(el.props.alt ?? 'Logo')}
          className="h-10 w-auto object-contain"
        />
      ) : (
        <div className="flex h-12 w-32 items-center justify-center rounded-md border border-dashed border-[#D5DBE7] text-xs text-[#75809A]">
          Logo
        </div>
      );
    }
    if (isPageSectionType(el.type)) {
      return (
        <div className="pointer-events-none overflow-hidden rounded-md select-none">
          <PageSectionRenderer
            element={el.hidden ? { ...el, hidden: false } : el}
            settings={{ ...settings, animationStyle: 'none' }}
            previewMode={previewMode}
          />
        </div>
      );
    }
    return null;
  }

  const f = item.field;
  const common =
    'h-11 w-full rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] px-3 text-sm text-[#94A0B8] dark:border-border dark:bg-background';
  switch (f.type) {
    case 'textarea':
      return (
        <div className="dark:border-border dark:bg-background h-24 w-full rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] px-3 py-2 text-sm text-[#94A0B8]">
          {f.placeholder || 'Type your answer here...'}
        </div>
      );
    case 'select':
    case 'multiselect':
      return (
        <div className={cn(common, 'flex items-center justify-between')}>
          <span>{f.placeholder || 'Choose an option...'}</span>
          <ChevronDown className="size-4" />
        </div>
      );
    case 'checkbox':
    case 'toggle':
      return (
        <div className="flex items-center gap-2 text-sm text-[#4B587C]">
          <div className="size-4 rounded border border-[#C9D2E3]" />
          {f.label}
        </div>
      );
    case 'checkbox_group':
    case 'radio':
    case 'likert':
      return (
        <div
          className={cn(
            'flex gap-3',
            f.optionLayout === 'horizontal' ? 'flex-row flex-wrap' : 'flex-col',
          )}
        >
          {(f.options ?? ['Option 1', 'Option 2']).slice(0, 4).map((opt) => (
            <div
              key={opt}
              className="flex items-center gap-2 text-sm text-[#4B587C]"
            >
              <div
                className={cn(
                  'size-4 border border-[#C9D2E3]',
                  f.type === 'radio' || f.type === 'likert'
                    ? 'rounded-full'
                    : 'rounded',
                )}
              />
              <span>{opt}</span>
            </div>
          ))}
        </div>
      );
    case 'file':
    case 'file_multiple':
      return (
        <div className="dark:border-border dark:bg-background flex flex-col items-center justify-center rounded-xl border border-dashed border-[#C9D2E3] bg-[#FBFCFE] px-4 py-6 text-center text-sm text-[#75809A]">
          <span className="font-medium text-[#5945F5]">
            Click to upload or drag a file here
          </span>
          <span>PDF, images, or documents</span>
        </div>
      );
    case 'rating':
      return (
        <div className="flex gap-1 text-[#D5DBE7]">
          {'★★★★★'.split('').map((s, i) => (
            <span key={i} className="text-xl">
              {s}
            </span>
          ))}
        </div>
      );
    case 'slider':
      return (
        <div className="py-2">
          <div className="h-2 rounded-full bg-[#E5E9F2]">
            <div className="h-2 w-1/3 rounded-full bg-[#5945F5]" />
          </div>
        </div>
      );
    case 'signature':
      return (
        <div className="dark:border-border dark:bg-background h-24 rounded-xl border border-dashed border-[#C9D2E3] bg-[#FBFCFE]" />
      );
    case 'address_group':
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className={cn(common, 'flex items-center sm:col-span-2')}>
            Street address
          </div>
          <div className={cn(common, 'flex items-center')}>City</div>
          <div className={cn(common, 'flex items-center')}>State / ZIP</div>
        </div>
      );
    case 'name_group':
      return (
        <div className="grid gap-2 sm:grid-cols-3">
          <div className={cn(common, 'flex items-center')}>First name</div>
          <div className={cn(common, 'flex items-center')}>Middle name</div>
          <div className={cn(common, 'flex items-center')}>Last name</div>
        </div>
      );
    case 'repeater':
      return (
        <div className="rounded-xl border border-dashed border-[#C9D2E3] p-3 text-sm text-[#75809A]">
          Repeatable items
        </div>
      );
    case 'hidden':
      return (
        <div className="rounded-md bg-slate-100 px-3 py-2 text-xs text-[#75809A]">
          Hidden from people filling the form
        </div>
      );
    default:
      return (
        <div className={common + ' flex items-center'}>
          {f.placeholder || `Type ${f.label.toLowerCase()}...`}
        </div>
      );
  }
}

function SortableCanvasItem({
  item,
  formId,
  selected,
  onSelect,
  onRemoveOwn,
  onDuplicateSelected,
  onToggleElementHidden,
  onMoveItem,
  settings,
  previewMode,
}: {
  item: ResolvedItem;
  formId: string;
  selected: boolean;
  onSelect: (id: string) => void;
  onRemoveOwn: (id: string, kind: 'field' | 'element') => void;
  onDuplicateSelected: () => void;
  onToggleElementHidden?: (id: string, hidden: boolean) => void;
  onMoveItem?: (id: string, direction: 'up' | 'down') => void;
  settings: FormContent['settings'];
  previewMode: 'desktop' | 'mobile';
}) {
  const id = getItemId(item);
  const isOwn = isOwnCanvasItem(item, formId);
  const isLocked =
    (item.kind === 'field' && item.field.locked) ||
    (item.kind === 'element' && !!item.locked);
  const isExcluded = item.kind === 'element' && !!item.element.hidden;
  const disabled = isLocked;
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled, data: { source: 'canvas', item } });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };
  const isSection = item.kind === 'element' && item.element.type === 'section';
  if (isSection) return null;

  const label =
    item.kind === 'field'
      ? item.field.label
      : getElementDisplayLabel(
          item.element.type,
          item.element.props,
          item.element.sectionLabel,
        ) || resolvedItemLabel(item);
  const required = item.kind === 'field' && item.field.required;
  const showLabel = !(
    item.kind === 'field' &&
    (item.field.type === 'checkbox' || item.field.type === 'toggle')
  );
  const isPageSection =
    item.kind === 'element' && isPageSectionType(item.element.type);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(!disabled ? attributes : {})}
      {...(!disabled ? listeners : {})}
      className={cn(
        'group dark:bg-card relative bg-white transition-all',
        isPageSection ? 'rounded-md' : 'rounded-lg border px-4 py-3.5',
        !disabled && 'cursor-grab active:cursor-grabbing',
        selected
          ? isPageSection
            ? 'z-10 shadow-md ring-2 ring-[#2563EB]'
            : 'border-[#2563EB] bg-[#EFF6FF]/40 ring-2 ring-[#2563EB]/20'
          : isPageSection
            ? 'hover:z-10 hover:ring-1 hover:ring-[#60A5FA]'
            : 'border-[#E2E8F0] hover:border-[#93C5FD] hover:shadow-xs',
        isExcluded && 'ring-dashed opacity-50 ring-1 ring-slate-400',
        isDragging && 'opacity-40',
      )}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(id);
        }
      }}
      aria-label={`Select ${label}`}
      data-canvas-item-id={id}
    >
      {isPageSection ? (
        <div
          className={cn(
            'pointer-events-none absolute top-2 left-2 z-20 flex flex-wrap items-center gap-1.5 transition-opacity',
            selected || isExcluded || isLocked
              ? 'opacity-100'
              : 'opacity-0 group-hover:opacity-100',
          )}
        >
          <span className="inline-flex items-center gap-1 rounded-md bg-[#0F172A]/85 px-2 py-0.5 text-[11px] font-medium text-white shadow-xs backdrop-blur-xs">
            {!disabled ? (
              <GripVertical className="size-3 text-white/70" aria-hidden />
            ) : null}
            {label}
          </span>
          {!isOwn ? (
            <span className="rounded-md bg-[#2563EB]/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
              Parent
            </span>
          ) : null}
          {isLocked ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
              <Lock className="size-2.5" /> Locked
            </span>
          ) : null}
          {isExcluded ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-700/90 px-1.5 py-0.5 text-[10px] font-medium text-white">
              <EyeOff className="size-2.5" /> Excluded
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        className={cn(
          'dark:bg-card absolute -top-3 right-3 z-20 flex items-center gap-0.5 rounded-lg border border-[#E2E8F0] bg-white p-1 shadow-sm transition-opacity',
          selected
            ? 'opacity-100'
            : 'pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100',
        )}
      >
        {!disabled && onMoveItem ? (
          <>
            <button
              type="button"
              className="rounded-md p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
              aria-label="Move up"
              title="Move up"
              onClick={(e) => {
                e.stopPropagation();
                onMoveItem(id, 'up');
              }}
            >
              <ArrowUp className="size-3.5" />
            </button>
            <button
              type="button"
              className="rounded-md p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
              aria-label="Move down"
              title="Move down"
              onClick={(e) => {
                e.stopPropagation();
                onMoveItem(id, 'down');
              }}
            >
              <ArrowDown className="size-3.5" />
            </button>
          </>
        ) : null}
        {item.kind === 'element' && !isLocked && onToggleElementHidden ? (
          <button
            type="button"
            className={cn(
              'rounded-md p-1 transition-colors',
              isExcluded
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                : 'text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]',
            )}
            aria-label={isExcluded ? 'Include section' : 'Exclude section'}
            title={isExcluded ? 'Include on page' : 'Exclude from page'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleElementHidden(id, !isExcluded);
            }}
          >
            {isExcluded ? (
              <Eye className="size-3.5" />
            ) : (
              <EyeOff className="size-3.5" />
            )}
          </button>
        ) : null}
        {!disabled && isOwn ? (
          <>
            <button
              type="button"
              className="rounded-md p-1 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
              aria-label="Duplicate"
              title="Duplicate"
              onClick={(e) => {
                e.stopPropagation();
                onDuplicateSelected();
              }}
            >
              <Copy className="size-3.5" />
            </button>
            <button
              type="button"
              className="rounded-md p-1 text-[#64748B] hover:bg-red-50 hover:text-red-600"
              aria-label="Delete"
              title="Delete"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveOwn(id, item.kind);
              }}
            >
              <Trash2 className="size-3.5" />
            </button>
          </>
        ) : null}
      </div>

      {!isPageSection && showLabel ? (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {!disabled ? (
              <GripVertical
                className="size-4 shrink-0 text-[#94A3B8] group-hover:text-[#2563EB]"
                aria-hidden
              />
            ) : null}
            <span className="dark:text-foreground text-sm font-semibold text-[#0F172A]">
              {label}
            </span>
            {required ? <span className="text-red-500">*</span> : null}
            {!isOwn ? (
              <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
                From parent
              </span>
            ) : null}
            {isLocked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                <Lock className="size-3" /> Locked
              </span>
            ) : null}
            {isExcluded ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                <EyeOff className="size-3" /> Excluded
              </span>
            ) : null}
          </div>
        </div>
      ) : !isPageSection ? (
        <div className="mb-1 flex items-center gap-2">
          {!isOwn ? (
            <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-medium text-[#2563EB]">
              From parent
            </span>
          ) : null}
          {isLocked ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
              <Lock className="size-3" /> Locked
            </span>
          ) : null}
        </div>
      ) : null}
      <FieldPreview item={item} settings={settings} previewMode={previewMode} />
      {item.kind === 'field' && item.field.helpText ? (
        <p className="mt-2 text-xs text-[#64748B]">{item.field.helpText}</p>
      ) : null}
    </div>
  );
}

type Block = {
  section: ResolvedItem | null;
  items: ResolvedItem[];
};

function buildBlocks(items: ResolvedItem[]): Block[] {
  const blocks: Block[] = [];
  let current: Block = { section: null, items: [] };
  for (const item of items) {
    if (item.kind === 'element' && item.element.type === 'section') {
      if (current.section || current.items.length) blocks.push(current);
      current = { section: item, items: [] };
    } else {
      current.items.push(item);
    }
  }
  if (current.section || current.items.length) blocks.push(current);
  if (blocks.length === 0) blocks.push({ section: null, items: [] });
  return blocks;
}

function SortableSectionHeader({
  section,
  sectionIndex,
  selected,
  collapsed,
  onSelect,
  onToggle,
  onRemoveOwn,
  onDuplicateSelected,
  formId,
}: {
  section: ResolvedItem & { kind: 'element' };
  sectionIndex: number;
  selected: boolean;
  collapsed: boolean;
  onSelect: (id: string) => void;
  onToggle: () => void;
  onRemoveOwn: (id: string, kind: 'field' | 'element') => void;
  onDuplicateSelected: () => void;
  formId: string;
}) {
  const id = getItemId(section);
  const isOwn = isOwnCanvasItem(section, formId);
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    disabled: false,
    data: { source: 'canvas', item: section },
  });
  const style = { transform: CSS.Transform.toString(transform), transition };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group dark:border-border relative flex items-center gap-3 border-b border-[#E5E9F2] px-5 py-4',
        selected && 'bg-[#F7F6FF]',
        isDragging && 'opacity-40',
      )}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(id);
        }
      }}
      data-canvas-item-id={id}
    >
      <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-[#5945F5] text-xs font-semibold text-white">
        {sectionIndex}
      </span>
      <div className="min-w-0 flex-1">
        <div className="dark:text-foreground truncate text-sm font-semibold text-[#17213D]">
          {String(section.element.props.title ?? 'Section')}
        </div>
        {section.element.props.description ? (
          <div className="truncate text-xs text-[#75809A]">
            {String(section.element.props.description)}
          </div>
        ) : null}
      </div>
      {selected && isOwn ? (
        <div className="flex items-center gap-1 rounded-lg border border-[#E5E9F2] bg-white p-1 shadow-sm">
          <button
            type="button"
            className="rounded-md p-1.5 text-[#75809A] hover:bg-slate-100"
            aria-label="Duplicate section"
            onClick={(e) => {
              e.stopPropagation();
              onDuplicateSelected();
            }}
          >
            <Copy className="size-3.5" />
          </button>
          <button
            type="button"
            className="rounded-md p-1.5 text-[#75809A] hover:bg-red-50 hover:text-red-600"
            aria-label="Delete section"
            onClick={(e) => {
              e.stopPropagation();
              onRemoveOwn(id, 'element');
            }}
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ) : null}
      <button
        type="button"
        className="rounded-md p-1.5 text-[#75809A] hover:bg-slate-100"
        aria-label={collapsed ? 'Expand section' : 'Collapse section'}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
      >
        <ChevronDown
          className={cn(
            'size-4 transition-transform',
            collapsed && '-rotate-90',
          )}
        />
      </button>
      <button
        type="button"
        className="cursor-grab rounded-md p-1 text-[#A3ADC2] hover:bg-slate-100 active:cursor-grabbing"
        {...listeners}
        {...attributes}
        aria-label="Drag section"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="size-4" />
      </button>
    </div>
  );
}

export function BuilderCanvas({
  formId,
  form: _form,
  draft,
  items,
  selectedId,
  onSelect,
  onRemoveOwn,
  onDuplicateSelected,
  onToggleElementHidden,
  onMoveItem,
  dragActive,
  overId,
  canvasTab,
  onCanvasTabChange,
  zoom,
  onZoomChange,
  isFullscreen,
  onToggleFullscreen,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  previewMode,
  onPreviewModeChange,
  onUpdateSettings,
  previewResolved: _previewResolved,
  onAddSection,
  onAddSectionCategory,
  onUpdateOwnElement,
  onSetElementOverride,
  onAddFormField,
  onUpdateOwnField,
}: {
  formId: string;
  form: FormRecord;
  draft: FormContent;
  items: ResolvedItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onRemoveOwn: (id: string, kind: 'field' | 'element') => void;
  onDuplicateSelected: () => void;
  onToggleElementHidden?: (id: string, hidden: boolean) => void;
  onMoveItem?: (id: string, direction: 'up' | 'down') => void;
  dragActive: boolean;
  overId: string | null;
  canvasTab: 'build' | 'settings' | 'integrations' | 'prompt-help';
  onCanvasTabChange: (
    tab: 'build' | 'settings' | 'integrations' | 'prompt-help',
  ) => void;
  zoom: number;
  onZoomChange: (z: number) => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  previewMode: 'desktop' | 'mobile';
  onPreviewModeChange: (m: 'desktop' | 'mobile') => void;
  onUpdateSettings: (
    patch: Partial<FormContent['settings']>,
    coalesceKey?: string,
  ) => void;
  previewResolved: ResolvedForm | null;
  onAddSection: () => void;
  onAddSectionCategory?: (category: SectionCategory) => void;
  onUpdateOwnElement?: (
    id: string,
    patch: Partial<LayoutElement>,
    coalesceKey?: string,
  ) => void;
  onSetElementOverride?: (
    id: string,
    props: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  onAddFormField?: (type: FieldType, label: string) => void;
  onUpdateOwnField?: (
    key: string,
    patch: Partial<OwnField>,
    coalesceKey?: string,
  ) => void;
}) {
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<
    Record<string, boolean>
  >({});
  const [companyNotes, setCompanyNotes] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [liveSectionHeights, setLiveSectionHeights] = useState<
    Record<string, number>
  >({});
  const elementItems = useMemo(
    () =>
      items.filter(
        (i): i is Extract<ResolvedItem, { kind: 'element' }> =>
          i.kind === 'element',
      ),
    [items],
  );
  const formFields = useMemo<ResolvedField[]>(
    () =>
      items
        .filter(
          (i): i is Extract<ResolvedItem, { kind: 'field' }> =>
            i.kind === 'field',
        )
        .map((i) => i.field),
    [items],
  );
  const hasFormSection = useMemo(
    () => elementItems.some((i) => i.element.type === 'form_section'),
    [elementItems],
  );
  const itemIds = useMemo(() => {
    const seen = new Set<string>();
    const ids: string[] = [];
    for (const item of items) {
      const id = getItemId(item);
      if (seen.has(id)) continue;
      seen.add(id);
      ids.push(id);
    }
    return ids;
  }, [items]);
  const blocks = useMemo(() => buildBlocks(items), [items]);
  const hasPageSections = useMemo(
    () =>
      items.some(
        (i) => i.kind === 'element' && isPageSectionType(i.element.type),
      ),
    [items],
  );

  const renderFieldList = (
    blockItems: ResolvedItem[],
    slotOffset: number,
    isLastBlock: boolean,
  ) => (
    <div className="space-y-1">
      {blockItems.length === 0 ? (
        <DropSlot
          id={`slot:${slotOffset}`}
          active={dragActive}
          overId={overId}
        />
      ) : null}
      {blockItems.map((item, idx) => {
        const absoluteIndex = slotOffset + idx;
        return (
          <React.Fragment key={`${getItemId(item)}-${absoluteIndex}`}>
            <DropSlot
              id={`slot:${absoluteIndex}`}
              active={dragActive}
              overId={overId}
            />
            <SortableCanvasItem
              item={item}
              formId={formId}
              selected={selectedId === getItemId(item)}
              onSelect={onSelect}
              onRemoveOwn={onRemoveOwn}
              onDuplicateSelected={onDuplicateSelected}
              onToggleElementHidden={onToggleElementHidden}
              onMoveItem={onMoveItem}
              settings={draft.settings}
              previewMode={previewMode}
            />
          </React.Fragment>
        );
      })}
      {isLastBlock ? (
        <DropSlot
          id={`slot:${slotOffset + blockItems.length}`}
          active={dragActive}
          overId={overId}
        />
      ) : null}
    </div>
  );

  const blockOffsets = useMemo(() => {
    const offsets: number[] = [];
    let off = 0;
    for (const b of blocks) {
      const hasSection = b.section ? 1 : 0;
      offsets.push(off + hasSection);
      off += hasSection + b.items.length;
    }
    return offsets;
  }, [blocks]);

  return (
    <section className="dark:border-border dark:bg-card flex h-full min-h-0 flex-col rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="dark:border-border flex h-12 items-center justify-between gap-3 border-b border-[#E2E8F0] px-4">
        <div className="flex min-w-0 items-center gap-4">
          {(['build', 'settings', 'integrations'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onCanvasTabChange(tab)}
              className={cn(
                'relative flex h-12 shrink-0 items-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors',
                canvasTab === tab
                  ? 'text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#0F172A]',
              )}
            >
              {tab === 'build'
                ? 'Build'
                : tab === 'settings'
                  ? 'Page settings'
                  : 'Integrations'}
              {canvasTab === tab ? (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#2563EB]" />
              ) : null}
            </button>
          ))}
        </div>
        {canvasTab === 'build' ? (
          <div className="flex items-center gap-1">
            <div className="mr-1 flex items-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-0.5">
              <button
                type="button"
                onClick={() => onPreviewModeChange('desktop')}
                aria-label="Desktop canvas"
                title="Desktop view"
                className={cn(
                  'rounded px-2 py-1 transition-colors',
                  previewMode === 'desktop'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]',
                )}
              >
                <Monitor className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onPreviewModeChange('mobile')}
                aria-label="Mobile canvas"
                title="Mobile view"
                className={cn(
                  'rounded px-2 py-1 transition-colors',
                  previewMode === 'mobile'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]',
                )}
              >
                <Smartphone className="size-3.5" />
              </button>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo"
            >
              <Undo2 className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo"
            >
              <Redo2 className="size-4" />
            </Button>
            <div className="mx-1 h-5 w-px bg-[#E2E8F0]" />
            <select
              value={zoom}
              onChange={(e) => onZoomChange(Number(e.target.value))}
              className="h-8 rounded-md border border-[#E5E9F2] bg-white px-2 py-0 text-xs leading-none text-[#17213D]"
              aria-label="Zoom"
            >
              {[75, 90, 100, 110, 125].map((z) => (
                <option key={z} value={z}>
                  {z}%
                </option>
              ))}
            </select>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? (
                <Minimize2 className="size-4" />
              ) : (
                <Maximize2 className="size-4" />
              )}
            </Button>
          </div>
        ) : null}
      </div>

      <div
        className="dark:bg-background/40 min-h-0 flex-1 overflow-x-hidden overflow-y-auto bg-[#F1F5F9] p-4 md:p-6"
        onClick={() => onSelect(null)}
      >
        <div
          style={{ zoom: zoom / 100 }}
          className={cn(
            'mx-auto space-y-4 transition-all',
            previewMode === 'mobile'
              ? 'max-w-[390px]'
              : hasPageSections
                ? 'max-w-5xl'
                : 'max-w-3xl',
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {canvasTab === 'settings' ? (
            <div className="dark:border-border dark:bg-card rounded-2xl border border-[#E5E9F2] bg-white p-6 shadow-sm">
              <h3 className="text-base font-semibold text-[#17213D]">
                Page settings
              </h3>
              <p className="mt-1 text-sm text-[#75809A]">
                Configure page title, theme colors, and form submission
                behavior.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-[#17213D]">Page title</span>
                  <input
                    className="h-11 w-full rounded-xl border border-[#E5E9F2] px-3"
                    value={draft.settings.title ?? ''}
                    onChange={(e) =>
                      onUpdateSettings(
                        { title: e.target.value },
                        'settings.title',
                      )
                    }
                    placeholder="e.g. Job Application"
                  />
                </label>
                <label className="space-y-1.5 text-sm">
                  <span className="font-medium text-[#17213D]">
                    Submit button text
                  </span>
                  <input
                    className="h-11 w-full rounded-xl border border-[#E5E9F2] px-3"
                    value={draft.settings.submitLabel ?? ''}
                    onChange={(e) =>
                      onUpdateSettings(
                        { submitLabel: e.target.value },
                        'settings.submitLabel',
                      )
                    }
                    placeholder="Submit"
                  />
                </label>
                <label className="space-y-1.5 text-sm sm:col-span-2">
                  <span className="font-medium text-[#17213D]">
                    Description
                  </span>
                  <textarea
                    className="min-h-24 w-full rounded-xl border border-[#E5E9F2] px-3 py-2"
                    value={draft.settings.about ?? ''}
                    onChange={(e) =>
                      onUpdateSettings(
                        { about: e.target.value },
                        'settings.about',
                      )
                    }
                    placeholder="Tell people what this page is for..."
                  />
                </label>
                <div className="border-t border-[#E5E9F2] pt-4 sm:col-span-2">
                  <h4 className="mb-3 text-sm font-semibold text-[#17213D]">
                    Theme &amp; Entrance Animations
                  </h4>
                  <ThemeAndMotionPicker
                    primaryColor={draft.settings.primaryColor || '#252b69'}
                    secondaryColor={draft.settings.secondaryColor || '#10165e'}
                    accentColor={draft.settings.accentColor || '#a52225'}
                    animationStyle={
                      draft.settings.animationStyle ?? 'blur-reveal'
                    }
                    onChangeColors={(colors) =>
                      onUpdateSettings(colors, 'settings.theme')
                    }
                    onChangeAnimation={(animationStyle) =>
                      onUpdateSettings({ animationStyle })
                    }
                  />
                </div>
              </div>
            </div>
          ) : canvasTab === 'integrations' ? (
            <div className="dark:border-border dark:bg-card rounded-2xl border border-[#E5E9F2] bg-white p-8 text-center shadow-sm">
              <h3 className="text-base font-semibold text-[#17213D]">
                Integrations
              </h3>
              <p className="mt-2 text-sm text-[#75809A]">
                Connect this page to your CRM &amp; tools from the Integrations
                page.
              </p>
            </div>
          ) : canvasTab === 'prompt-help' ? (
            (() => {
              const activeSections = extractActivePageSections(items);
              const promptText = buildAiCopyPrompt({
                pageName: _form.name || draft.settings.title || 'Landing Page',
                items,
                companyNotes,
              });
              return (
                <div className="dark:border-border dark:bg-card space-y-5 rounded-2xl border border-[#E5E9F2] bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-[#F1EEFF] text-[#5945F5]">
                          <Sparkles className="size-4" />
                        </span>
                        <h3 className="text-base font-semibold text-[#17213D]">
                          Prompt Help — AI Copy Generator
                        </h3>
                      </div>
                      <p className="mt-1 text-sm text-[#75809A]">
                        Copy this prompt into ChatGPT, Claude, or Gemini with
                        your company details. It lists every active section on
                        your page and its exact fields so the AI gives you
                        ready-to-paste copy.
                      </p>
                    </div>
                    <Button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(promptText);
                        setCopiedPrompt(true);
                        setTimeout(() => setCopiedPrompt(false), 2000);
                      }}
                      className="shrink-0 gap-1.5"
                    >
                      {copiedPrompt ? (
                        <>
                          <Check className="size-4" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="size-4" /> Copy AI Prompt
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#17213D]">
                      Your company / offer details (optional — included in
                      prompt)
                    </label>
                    <textarea
                      className="min-h-20 w-full rounded-xl border border-[#E5E9F2] px-3 py-2 text-sm"
                      value={companyNotes}
                      onChange={(e) => setCompanyNotes(e.target.value)}
                      placeholder="e.g. We are Northwind Academy helping high schoolers with college admissions & test prep. Free for military families..."
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-medium text-[#17213D]">
                      <span>
                        Active sections detected ({activeSections.length})
                      </span>
                      <span className="text-[#75809A]">
                        Excluded sections are automatically omitted
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {activeSections.map((sec, idx) => (
                        <div
                          key={sec.id}
                          className="rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] p-3 text-xs"
                        >
                          <div className="font-semibold text-[#17213D]">
                            {idx + 1}. {sec.label}
                          </div>
                          <div className="mt-1 text-[11px] text-[#75809A]">
                            Fields: {sec.fields.join(', ')}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#17213D]">
                      Ready-to-paste prompt
                    </label>
                    <pre className="max-h-72 overflow-y-auto rounded-xl border border-[#E5E9F2] bg-[#F8FAFC] p-3 font-mono text-xs whitespace-pre-wrap text-[#17213D]">
                      {promptText}
                    </pre>
                  </div>
                </div>
              );
            })()
          ) : (
            <SortableContext items={itemIds}>
              {items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#C9D2E3] bg-white px-6 py-14 text-center">
                  <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
                    <Sparkles className="size-7" />
                  </div>
                  <p className="mt-4 text-lg font-semibold text-[#17213D]">
                    Start building your page
                  </p>
                  <p className="mt-1 text-sm text-[#75809A]">
                    Add a section below to write, format text, drop pictures, or
                    embed a form directly on the page.
                  </p>
                </div>
              ) : null}

              {elementItems.map((item) => {
                const el = item.element;
                const elId = el.id;
                const isOwn = item.origin === 'own';
                const isLocked = !!item.locked;
                const isSelected = selectedId === elId;

                const handleUpdateProps = (
                  propsPatch: Record<string, unknown>,
                  coalesceKey?: string,
                ) => {
                  if (isLocked) return;
                  if (isOwn && onUpdateOwnElement) {
                    onUpdateOwnElement(
                      elId,
                      { props: propsPatch },
                      coalesceKey,
                    );
                  } else if (!isOwn && onSetElementOverride) {
                    onSetElementOverride(elId, propsPatch, coalesceKey);
                  }
                };

                const handleUpdateElement = (
                  patch: Partial<LayoutElement>,
                  coalesceKey?: string,
                ) => {
                  if (isLocked || !isOwn || !onUpdateOwnElement) return;
                  onUpdateOwnElement(elId, patch, coalesceKey);
                };

                return (
                  <div
                    key={elId}
                    data-canvas-item-id={elId}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(elId);
                    }}
                    className={cn(
                      'relative overflow-visible rounded-2xl border bg-white shadow-xs transition-all focus-within:z-40',
                      isSelected
                        ? 'z-30 border-[#2563EB] ring-2 ring-[#2563EB]/20'
                        : 'border-[#E2E8F0] hover:border-[#93C5FD]',
                      el.hidden && 'border-dashed opacity-55',
                    )}
                  >
                    <SectionInlineToolbar
                      element={el}
                      settings={draft.settings}
                      isOwn={isOwn}
                      locked={isLocked}
                      onUpdateElement={handleUpdateElement}
                      onUpdateProps={handleUpdateProps}
                      onMoveUp={
                        onMoveItem ? () => onMoveItem(elId, 'up') : undefined
                      }
                      onMoveDown={
                        onMoveItem ? () => onMoveItem(elId, 'down') : undefined
                      }
                      onDuplicate={
                        isOwn
                          ? () => {
                              onSelect(elId);
                              onDuplicateSelected();
                            }
                          : undefined
                      }
                      onToggleHidden={
                        onToggleElementHidden
                          ? () => onToggleElementHidden(elId, !el.hidden)
                          : undefined
                      }
                      onRemove={
                        isOwn ? () => onRemoveOwn(elId, 'element') : undefined
                      }
                    />
                    <div
                      style={{
                        minHeight:
                          liveSectionHeights[elId] !== undefined
                            ? `${liveSectionHeights[elId]}px`
                            : undefined,
                      }}
                    >
                      <EditableSectionBody
                        element={
                          liveSectionHeights[elId] !== undefined
                            ? {
                                ...el,
                                props: {
                                  ...(el.props ?? {}),
                                  sectionMinHeight: liveSectionHeights[elId],
                                },
                              }
                            : el
                        }
                        settings={draft.settings}
                        disabled={isLocked}
                        previewMode={previewMode}
                        onUpdateProps={handleUpdateProps}
                        formFields={
                          el.type === 'form_section' ? formFields : undefined
                        }
                        onAddFormField={onAddFormField}
                        onUpdateFormField={(key, patch) =>
                          onUpdateOwnField?.(key, patch)
                        }
                        onRemoveFormField={(key) => onRemoveOwn(key, 'field')}
                        onMoveFormField={(key, dir) => onMoveItem?.(key, dir)}
                      />
                    </div>
                    <SectionBottomResizeHandle
                      disabled={isLocked}
                      currentHeight={
                        typeof el.props?.sectionMinHeight === 'number'
                          ? el.props.sectionMinHeight
                          : 0
                      }
                      onPreviewHeight={(h) =>
                        setLiveSectionHeights((prev) => {
                          if (h === null) {
                            const next = { ...prev };
                            delete next[elId];
                            return next;
                          }
                          return { ...prev, [elId]: h };
                        })
                      }
                      onCommitHeight={(h) =>
                        handleUpdateProps({ sectionMinHeight: h })
                      }
                      onResetHeight={() =>
                        handleUpdateProps({ sectionMinHeight: 0 })
                      }
                    />
                  </div>
                );
              })}

              {/* Fallback for legacy forms that have fields without a form_section */}
              {!hasFormSection && formFields.length > 0 ? (
                <div className="rounded-2xl border border-[#E5E9F2] bg-white p-4 shadow-xs md:p-5">
                  {renderFieldList(
                    items.filter((i) => i.kind === 'field'),
                    0,
                    true,
                  )}
                </div>
              ) : null}

              {/* + Add Section with 4 Categories */}
              <div className="space-y-2">
                {addMenuOpen ? (
                  <div className="rounded-2xl border border-[#C9D2E3] bg-white p-4 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#17213D]">
                        Choose section category
                      </span>
                      <button
                        type="button"
                        onClick={() => setAddMenuOpen(false)}
                        className="text-xs text-slate-500 hover:text-slate-800"
                      >
                        Close
                      </button>
                    </div>
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                      {SECTION_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            if (onAddSectionCategory) {
                              onAddSectionCategory(cat.id);
                            } else {
                              onAddSection();
                            }
                            setAddMenuOpen(false);
                          }}
                          className="flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-left transition-all hover:border-[#2563EB] hover:bg-blue-50/40"
                        >
                          <span className="text-sm font-semibold text-[#17213D]">
                            {cat.label}
                          </span>
                          <span className="mt-1 text-[11px] leading-snug text-slate-500">
                            {cat.description}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => setAddMenuOpen((v) => !v)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#93C5FD] bg-[#F8FAFF] px-4 py-4 text-sm font-semibold text-[#2563EB] transition-colors hover:bg-[#EFF6FF]"
                >
                  <Plus className="size-4" />
                  Add Section
                </button>
              </div>
            </SortableContext>
          )}
        </div>
      </div>
    </section>
  );
}
