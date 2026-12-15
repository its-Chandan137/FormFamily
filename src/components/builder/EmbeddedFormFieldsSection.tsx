'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, Plus, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { isPageSectionType } from '@/lib/builder/sections';
import { FieldTypeIcon } from '@/components/shared/FieldTypeIcon';
import {
  categorizePaletteItems,
  type PaletteItemDef,
} from '@/components/builder/BuilderPalette';

interface EmbeddedFormFieldsSectionProps {
  paletteItems: PaletteItemDef[];
  existingFieldKeys: Set<string>;
  onAddField: (item: PaletteItemDef) => void;
}

export function EmbeddedFormFieldsSection({
  paletteItems,
  existingFieldKeys,
  onAddField,
}: EmbeddedFormFieldsSectionProps) {
  const [query, setQuery] = useState('');
  const [openCategory, setOpenCategory] = useState<string>('common');

  const fieldItems = useMemo(
    () =>
      paletteItems.filter(
        (i) =>
          i.kind === 'field' ||
          (i.kind === 'element' && !isPageSectionType(i.type)),
      ),
    [paletteItems],
  );

  const categories = useMemo(
    () => categorizePaletteItems(fieldItems),
    [fieldItems],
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

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-[#75809A]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search form fields..."
          className="h-9 w-full rounded-lg border border-[#E5E9F2] bg-[#FBFCFE] pr-2.5 pl-8 text-xs text-[#17213D] outline-none placeholder:text-[#94A0B8] focus:border-[#5945F5] focus:ring-2 focus:ring-[#5945F5]/15"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-2 text-xs text-[#75809A]">
          No fields match your search.
        </p>
      ) : (
        <div className="space-y-1">
          {filtered.map((category) => {
            const isOpen = query.trim() ? true : category.id === activeCategory;
            return (
              <div
                key={category.id}
                className="rounded-lg border border-[#E5E9F2] bg-[#FBFCFE]"
              >
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-2.5 py-2 text-left transition-colors hover:bg-slate-50"
                  onClick={() =>
                    setOpenCategory((cur) =>
                      cur === category.id ? '' : category.id,
                    )
                  }
                  aria-expanded={isOpen}
                >
                  <span className="min-w-0">
                    <span className="block text-xs font-semibold text-[#17213D]">
                      {category.title}
                    </span>
                    <span className="block truncate text-[11px] text-[#75809A]">
                      {category.description}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      'size-3.5 shrink-0 text-[#75809A] transition-transform',
                      !isOpen && '-rotate-90',
                    )}
                  />
                </button>
                {isOpen ? (
                  <div className="space-y-1 border-t border-[#E5E9F2] bg-white p-1.5">
                    {category.items.map((item) => {
                      const alreadyAdded =
                        !!item.key && existingFieldKeys.has(item.key);
                      return (
                        <button
                          key={`${item.kind}:${item.key ?? item.type}`}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => onAddField(item)}
                          className={cn(
                            'group flex w-full items-center gap-2 rounded-lg border border-[#E5E9F2] bg-white px-2 py-1.5 text-left transition-all',
                            alreadyAdded
                              ? 'cursor-not-allowed opacity-45'
                              : 'hover:border-[#B9AFFF] hover:bg-[#F7F6FF]',
                          )}
                        >
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-[#F1EEFF] text-[#5945F5]">
                            <FieldTypeIcon
                              type={item.type}
                              className="size-3.5"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-xs font-medium text-[#17213D]">
                              {item.label}
                            </span>
                            {alreadyAdded ? (
                              <span className="block text-[10px] text-[#75809A]">
                                Already added
                              </span>
                            ) : null}
                          </span>
                          {!alreadyAdded ? (
                            <Plus
                              className="size-3.5 shrink-0 text-[#75809A] group-hover:text-[#5945F5]"
                              aria-hidden
                            />
                          ) : null}
                        </button>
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
  );
}
