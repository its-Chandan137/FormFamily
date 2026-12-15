'use client';

import { useMemo, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, Layers, LayoutGrid, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isPageSectionType, SECTION_REGISTRY } from '@/lib/builder/sections';
import { getItemId, resolvedItemLabel } from '@/lib/builder/helpers';
import { FieldTypeIcon } from '@/components/shared/FieldTypeIcon';
import type { ResolvedItem } from '@/types';

export interface PaletteItemDef {
  kind: 'field' | 'element';
  key?: string;
  type: string;
  label: string;
  /** Preset library field (fixed key). Generic fields omit key. */
  preset?: boolean;
}

interface CategoryDef {
  id: string;
  title: string;
  description: string;
  items: PaletteItemDef[];
}

function DraggablePaletteItem({
  item,
  disabled,
  disabledReason,
  onAdd,
}: {
  item: PaletteItemDef;
  disabled: boolean;
  disabledReason?: string;
  onAdd: () => void;
}) {
  const id = `palette:${item.kind}:${item.kind === 'field' ? (item.key ?? item.type) : item.type}`;
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id, disabled, data: { source: 'palette', item } });
  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group dark:border-border dark:bg-card relative flex flex-col items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-2 py-3 text-center transition-all',
        disabled
          ? 'cursor-not-allowed opacity-45'
          : 'dark:hover:bg-accent/30 cursor-grab hover:border-[#2563EB] hover:bg-[#F8FAFC] hover:shadow-xs active:cursor-grabbing',
        isDragging && 'opacity-40',
      )}
      {...listeners}
      {...attributes}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={
        disabled
          ? `${item.label}, already added`
          : `Drag ${item.label} to canvas or click to add`
      }
      aria-disabled={disabled}
      title={disabled ? (disabledReason ?? 'Already added') : item.label}
      onClick={() => {
        if (!disabled) onAdd();
      }}
      onKeyDown={(e) => {
        if (disabled) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onAdd();
        }
      }}
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#EFF6FF] text-[#2563EB] transition-colors group-hover:bg-[#DBEAFE]">
        <FieldTypeIcon type={item.type} className="size-4" />
      </span>
      <span className="dark:text-foreground line-clamp-2 w-full text-[11px] leading-tight font-medium text-[#1E293B]">
        {item.label}
      </span>
      {!disabled ? (
        <span
          className="absolute top-1.5 right-1.5 flex size-4 items-center justify-center rounded text-[#94A3B8] opacity-0 transition-opacity group-hover:text-[#2563EB] group-hover:opacity-100"
          aria-hidden
        >
          <Plus className="size-3" />
        </span>
      ) : null}
    </div>
  );
}

const FRIENDLY_LABELS: Record<string, string> = {
  text: 'Short answer',
  textarea: 'Long answer',
  email: 'Email address',
  phone: 'Phone number',
  number: 'Number',
  currency: 'Money amount',
  date: 'Date',
  time: 'Time',
  datetime: 'Date & time',
  daterange: 'Date range',
  select: 'Dropdown',
  multiselect: 'Multi-select',
  radio: 'Single choice',
  checkbox: 'Checkbox',
  checkbox_group: 'Multiple choices',
  toggle: 'Yes / No switch',
  rating: 'Star rating',
  slider: 'Slider',
  likert: 'Opinion scale',
  file: 'File upload',
  file_multiple: 'Multiple files',
  signature: 'Signature',
  address_group: 'Address',
  name_group: 'Full name',
  repeater: 'Repeatable group',
  hidden: 'Hidden field',
  section: 'Section',
  logo: 'Logo',
  heading: 'Heading',
  richtext: 'Text block',
  divider: 'Divider line',
};

const COMMON_TYPES = new Set([
  'text',
  'textarea',
  'email',
  'phone',
  'number',
  'date',
  'select',
  'radio',
  'checkbox',
  'file',
]);

const CHOICE_TYPES = new Set([
  'select',
  'multiselect',
  'radio',
  'checkbox',
  'checkbox_group',
  'toggle',
  'rating',
  'slider',
  'likert',
]);

const CONTACT_TYPES = new Set([
  'email',
  'phone',
  'address_group',
  'name_group',
]);

const LAYOUT_TYPES = new Set([
  'section',
  'heading',
  'richtext',
  'divider',
  'logo',
]);

export function categorizePaletteItems(items: PaletteItemDef[]): CategoryDef[] {
  const pageSections: PaletteItemDef[] = [];
  const common: PaletteItemDef[] = [];
  const contact: PaletteItemDef[] = [];
  const choices: PaletteItemDef[] = [];
  const more: PaletteItemDef[] = [];
  const layout: PaletteItemDef[] = [];
  const presets: PaletteItemDef[] = [];

  for (const item of items) {
    const sectionMeta =
      item.kind === 'element'
        ? SECTION_REGISTRY[item.type as keyof typeof SECTION_REGISTRY]
        : undefined;
    const normalized: PaletteItemDef = {
      ...item,
      label: item.preset
        ? item.label
        : (sectionMeta?.label ?? FRIENDLY_LABELS[item.type] ?? item.label),
    };
    if (item.preset) {
      presets.push(normalized);
      continue;
    }
    if (item.kind === 'element' && isPageSectionType(item.type)) {
      pageSections.push(normalized);
      continue;
    }
    if (item.kind === 'element' || LAYOUT_TYPES.has(item.type)) {
      layout.push(normalized);
      continue;
    }
    if (CONTACT_TYPES.has(item.type)) {
      contact.push(normalized);
      continue;
    }
    if (CHOICE_TYPES.has(item.type)) {
      choices.push(normalized);
      continue;
    }
    if (COMMON_TYPES.has(item.type)) {
      common.push(normalized);
      continue;
    }
    more.push(normalized);
  }

  // avoid duplicates across common/choices/contact: keep first seen category
  const seen = new Set<string>();
  const dedupe = (list: PaletteItemDef[]) =>
    list.filter((i) => {
      const k = `${i.kind}:${i.key ?? i.type}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

  const cats: CategoryDef[] = [];
  const pageSectionsD = dedupe(pageSections);
  if (pageSectionsD.length)
    cats.push({
      id: 'page_sections',
      title: 'Page sections',
      description:
        'Hero, nav, split features, stats, testimonials, form & footer.',
      items: pageSectionsD,
    });
  const commonD = dedupe(common);
  if (commonD.length)
    cats.push({
      id: 'common',
      title: 'Common questions',
      description: 'Most used fields to get started quickly.',
      items: commonD,
    });
  const contactD = dedupe(contact);
  if (contactD.length)
    cats.push({
      id: 'contact',
      title: 'Contact info',
      description: 'Collect how to reach people.',
      items: contactD,
    });
  const choicesD = dedupe(choices);
  if (choicesD.length)
    cats.push({
      id: 'choices',
      title: 'Choices',
      description: 'Let people pick from options.',
      items: choicesD,
    });
  const layoutD = dedupe(layout);
  if (layoutD.length)
    cats.push({
      id: 'layout',
      title: 'Text & layout',
      description: 'Add headings, sections, and instructions.',
      items: layoutD,
    });
  const moreD = dedupe(more);
  if (moreD.length)
    cats.push({
      id: 'more',
      title: 'More fields',
      description: 'Extra field types for special cases.',
      items: moreD,
    });
  const presetsD = dedupe(presets);
  if (presetsD.length)
    cats.push({
      id: 'presets',
      title: 'Ready-made fields',
      description: 'Preconfigured fields you can reuse.',
      items: presetsD,
    });
  return cats;
}

export function BuilderPalette({
  items,
  existingFieldKeys,
  canAddFields = true,
  hideFormFields = false,
  onAdd,
  canvasItems,
  selectedId,
  onSelectCanvasItem,
}: {
  items: PaletteItemDef[];
  existingFieldKeys: Set<string>;
  canAddFields?: boolean;
  hideFormFields?: boolean;
  onAdd: (item: PaletteItemDef) => void;
  canvasItems?: ResolvedItem[];
  selectedId?: string | null;
  onSelectCanvasItem?: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [panelTab, setPanelTab] = useState<'elements' | 'outline'>('elements');
  const [openCategory, setOpenCategory] = useState<string>('page_sections');

  const visibleItems = useMemo(
    () =>
      hideFormFields
        ? items.filter((i) => i.kind === 'element' && isPageSectionType(i.type))
        : items,
    [items, hideFormFields],
  );

  const categories = useMemo(
    () => categorizePaletteItems(visibleItems),
    [visibleItems],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((c) => ({
        ...c,
        items: c.items.filter((i) =>
          `${i.label} ${i.type} ${i.key ?? ''}`.toLowerCase().includes(q),
        ),
      }))
      .filter((c) => c.items.length > 0);
  }, [categories, query]);

  const activeCategory =
    filtered.find((c) => c.id === openCategory)?.id ?? filtered[0]?.id ?? null;

  const outlineItems = useMemo(() => {
    if (!canvasItems) return [];
    return canvasItems.filter((item) =>
      hideFormFields
        ? item.kind === 'element' && isPageSectionType(item.element.type)
        : true,
    );
  }, [canvasItems, hideFormFields]);

  return (
    <aside className="dark:border-border dark:bg-card flex h-full min-h-0 flex-col rounded-xl border border-[#E2E8F0] bg-white shadow-xs">
      <div className="dark:border-border border-b border-[#E2E8F0] px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="dark:text-foreground text-sm font-semibold text-[#0F172A]">
            {hideFormFields ? 'Page Elements' : 'Form Elements'}
          </h2>
          {canvasItems && onSelectCanvasItem ? (
            <div className="flex rounded-md bg-[#F1F5F9] p-0.5">
              <button
                type="button"
                onClick={() => setPanelTab('elements')}
                className={cn(
                  'inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors',
                  panelTab === 'elements'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]',
                )}
              >
                <LayoutGrid className="size-3" />
                Add
              </button>
              <button
                type="button"
                onClick={() => setPanelTab('outline')}
                className={cn(
                  'inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold transition-colors',
                  panelTab === 'outline'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-[#64748B] hover:text-[#0F172A]',
                )}
              >
                <Layers className="size-3" />
                Outline
              </button>
            </div>
          ) : null}
        </div>
        {panelTab === 'elements' ? (
          <div className="relative mt-2.5">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                hideFormFields ? 'Search sections...' : 'Search elements...'
              }
              className="dark:border-border dark:bg-background dark:text-foreground h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pr-2.5 pl-8 text-xs text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/15"
            />
          </div>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-2.5">
        {panelTab === 'outline' && onSelectCanvasItem ? (
          <div className="space-y-1">
            {outlineItems.length === 0 ? (
              <p className="px-2 py-4 text-xs text-[#64748B]">
                No sections on this page yet.
              </p>
            ) : (
              outlineItems.map((item, idx) => {
                const id = getItemId(item);
                const isSelected = selectedId === id;
                const label =
                  item.kind === 'element'
                    ? item.element.sectionLabel?.trim() ||
                      SECTION_REGISTRY[item.element.type]?.label ||
                      resolvedItemLabel(item)
                    : resolvedItemLabel(item);
                const isHidden =
                  item.kind === 'element' && !!item.element.hidden;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectCanvasItem(id)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                      isSelected
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-transparent bg-white text-[#334155] hover:border-[#E2E8F0] hover:bg-[#F8FAFC]',
                      isHidden && 'opacity-55',
                    )}
                  >
                    <span className="w-4 shrink-0 text-[11px] font-medium text-[#94A3B8] tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="min-w-0 flex-1 truncate text-xs font-medium">
                      {label}
                    </span>
                    {isHidden ? (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-[#64748B]">
                        Hidden
                      </span>
                    ) : null}
                  </button>
                );
              })
            )}
          </div>
        ) : filtered.length === 0 ? (
          <p className="px-2 py-4 text-xs text-[#64748B]">
            No elements match your search.
          </p>
        ) : (
          <div className="space-y-1.5">
            {filtered.map((category) => {
              const isOpen = query.trim()
                ? true
                : category.id === activeCategory;
              return (
                <div key={category.id} className="rounded-lg">
                  <button
                    type="button"
                    className={cn(
                      'dark:hover:bg-accent/10 flex w-full items-center justify-between rounded-lg px-2 py-2 text-left transition-colors hover:bg-[#F8FAFC]',
                      isOpen && 'bg-[#F8FAFC]',
                    )}
                    onClick={() =>
                      setOpenCategory((cur) =>
                        cur === category.id ? '' : category.id,
                      )
                    }
                    aria-expanded={isOpen}
                  >
                    <span className="min-w-0">
                      <span className="dark:text-foreground block text-xs font-semibold text-[#0F172A]">
                        {category.title}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'size-3.5 shrink-0 text-[#64748B] transition-transform',
                        !isOpen && '-rotate-90',
                      )}
                    />
                  </button>
                  {isOpen ? (
                    <div className="pt-1.5 pb-2">
                      {!canAddFields &&
                      category.id !== 'page_sections' &&
                      category.id !== 'layout' ? (
                        <div className="mb-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-800">
                          Select the <strong>Embedded Form Section</strong> on
                          the canvas to add form fields.
                        </div>
                      ) : null}
                      <div className="grid grid-cols-2 gap-2">
                        {category.items.map((item) => {
                          const alreadyAdded =
                            item.kind === 'field' &&
                            !!item.key &&
                            existingFieldKeys.has(item.key);
                          const needsFormSelection =
                            item.kind === 'field' && !canAddFields;
                          const disabled = alreadyAdded || needsFormSelection;
                          const disabledReason = alreadyAdded
                            ? 'Already added'
                            : needsFormSelection
                              ? 'Select Embedded Form first'
                              : undefined;
                          return (
                            <DraggablePaletteItem
                              key={`${item.kind}:${item.key ?? item.type}`}
                              item={item}
                              disabled={disabled}
                              disabledReason={disabledReason}
                              onAdd={() => onAdd(item)}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
