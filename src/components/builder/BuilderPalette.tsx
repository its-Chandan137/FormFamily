'use client';

import { useMemo, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, Plus, Search, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isPageSectionType, SECTION_REGISTRY } from '@/lib/builder/sections';
import { FieldTypeIcon } from '@/components/shared/FieldTypeIcon';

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
  onAdd,
}: {
  item: PaletteItemDef;
  disabled: boolean;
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
        'group dark:border-border dark:bg-card flex w-full items-center gap-3 rounded-xl border border-[#E5E9F2] bg-white px-3 py-2.5 text-left transition-all',
        disabled
          ? 'cursor-not-allowed opacity-45'
          : 'dark:hover:bg-accent/30 cursor-grab hover:border-[#B9AFFF] hover:bg-[#F7F6FF] hover:shadow-sm active:cursor-grabbing',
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
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#F1EEFF] text-[#5945F5]">
        <FieldTypeIcon type={item.type} className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="dark:text-foreground block truncate text-[13px] font-medium text-[#17213D]">
          {item.label}
        </span>
        <span className="block text-[11px] text-[#75809A]">
          {disabled ? 'Already added' : 'Click to add'}
        </span>
      </span>
      <span
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded-md border border-transparent text-[#75809A] transition-all',
          !disabled &&
            'group-hover:border-[#D7D0FF] group-hover:bg-white group-hover:text-[#5945F5]',
        )}
        aria-hidden
      >
        <Plus className="size-4" />
      </span>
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

function categorize(items: PaletteItemDef[]): CategoryDef[] {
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
  onAdd,
}: {
  items: PaletteItemDef[];
  existingFieldKeys: Set<string>;
  onAdd: (item: PaletteItemDef) => void;
}) {
  const [query, setQuery] = useState('');
  const [openCategory, setOpenCategory] = useState<string>('page_sections');

  const categories = useMemo(() => categorize(items), [items]);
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

  return (
    <aside className="dark:border-border dark:bg-card flex h-full min-h-0 flex-col rounded-xl border border-[#E5E9F2] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="dark:border-border border-b border-[#E5E9F2] px-4 py-4">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#F1EEFF] text-[#5945F5]">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h2 className="dark:text-foreground text-[15px] font-semibold text-[#17213D]">
              Add to your page
            </h2>
            <p className="text-xs text-[#75809A]">Click or drag any item</p>
          </div>
        </div>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#75809A]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sections & fields..."
            className="dark:border-border dark:bg-background dark:text-foreground h-10 w-full rounded-lg border border-[#E5E9F2] bg-[#FBFCFE] pr-3 pl-9 text-sm text-[#17213D] outline-none placeholder:text-[#94A0B8] focus:border-[#5945F5] focus:ring-2 focus:ring-[#5945F5]/15"
          />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <p className="px-2 py-4 text-sm text-[#75809A]">
            No fields match your search. Try a different word.
          </p>
        ) : (
          <div className="space-y-1">
            {filtered.map((category) => {
              const isOpen = query.trim()
                ? true
                : category.id === activeCategory;
              return (
                <div key={category.id} className="rounded-lg">
                  <button
                    type="button"
                    className={cn(
                      'dark:hover:bg-accent/10 flex w-full items-center justify-between rounded-lg px-2 py-2.5 text-left transition-colors hover:bg-slate-50',
                      isOpen && 'bg-[#FBFAFF]',
                    )}
                    onClick={() =>
                      setOpenCategory((cur) =>
                        cur === category.id ? '' : category.id,
                      )
                    }
                    aria-expanded={isOpen}
                  >
                    <span className="min-w-0">
                      <span className="dark:text-foreground block text-[13px] font-semibold text-[#17213D]">
                        {category.title}
                      </span>
                      <span className="block text-[11px] text-[#75809A]">
                        {category.description}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        'size-4 shrink-0 text-[#75809A] transition-transform',
                        !isOpen && '-rotate-90',
                      )}
                    />
                  </button>
                  {isOpen ? (
                    <div className="space-y-1.5 px-1 pt-1 pb-2">
                      {category.items.map((item) => {
                        const disabled =
                          item.kind === 'field' &&
                          !!item.key &&
                          existingFieldKeys.has(item.key);
                        return (
                          <DraggablePaletteItem
                            key={`${item.kind}:${item.key ?? item.type}`}
                            item={item}
                            disabled={disabled}
                            onAdd={() => onAdd(item)}
                          />
                        );
                      })}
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
