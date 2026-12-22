'use client';

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ArrowDown,
  ArrowUp,
  Check,
  EyeOff,
  GripVertical,
  Lock,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SECTION_REGISTRY } from '@/lib/builder/sections';
import { cn } from '@/lib/utils';
import type { ElementType } from '@/types';

export interface PreviewSectionSummary {
  id: string;
  label: string;
  type: ElementType;
  locked: boolean;
  hidden: boolean;
}

interface PreviewSectionOrderPanelProps {
  sections: PreviewSectionSummary[];
  activeSectionId: string | null;
  saving?: boolean;
  saved?: boolean;
  onSelectSection: (id: string) => void;
  onReorder: (activeId: string, overId: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onClose?: () => void;
}

interface SortableSectionRowProps {
  section: PreviewSectionSummary;
  index: number;
  total: number;
  isActive: boolean;
  onSelect: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function SortableSectionRow({
  section,
  index,
  total,
  isActive,
  onSelect,
  onMoveUp,
  onMoveDown,
}: SortableSectionRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: section.id,
    disabled: section.locked,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const typeLabel = SECTION_REGISTRY[section.type]?.label ?? section.type;
  const showTypeSubtitle =
    section.label.trim().toLowerCase() !== typeLabel.trim().toLowerCase();

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-order-section-id={section.id}
      className={cn(
        'group flex items-center gap-1.5 rounded-lg border bg-white px-2 py-1.5 transition-colors',
        isActive
          ? 'border-[#5945F5] bg-[#5945F5]/10 ring-2 ring-[#5945F5]/25'
          : 'border-[#E5E9F2] hover:border-[#C7D0E4]',
        isDragging && 'z-20 shadow-md ring-2 ring-[#5945F5]/25',
        section.hidden && 'opacity-65',
      )}
    >
      <button
        type="button"
        disabled={section.locked}
        aria-label={`Drag to reorder ${section.label}`}
        className={cn(
          'flex size-7 shrink-0 items-center justify-center rounded text-[#75809A] transition-colors',
          section.locked
            ? 'cursor-not-allowed opacity-40'
            : 'cursor-grab hover:bg-slate-100 hover:text-[#17213D] active:cursor-grabbing',
        )}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="size-3.5" aria-hidden />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="min-w-0 flex-1 text-left"
        title={`Jump to ${section.label}`}
      >
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#75809A] tabular-nums">
            {index + 1}.
          </span>
          <span className="truncate text-xs font-medium text-[#17213D]">
            {section.label}
          </span>
        </div>
        {showTypeSubtitle ? (
          <div className="truncate pl-4 text-[11px] text-[#75809A]">
            {typeLabel}
          </div>
        ) : null}
      </button>

      <div className="flex shrink-0 items-center gap-0.5">
        {section.hidden ? (
          <span
            className="inline-flex items-center rounded bg-slate-100 p-1 text-[#75809A]"
            title="Hidden section"
          >
            <EyeOff className="size-3" aria-hidden />
          </span>
        ) : null}
        {section.locked ? (
          <span
            className="inline-flex items-center rounded bg-amber-50 p-1 text-amber-600"
            title="Locked by ancestor"
          >
            <Lock className="size-3" aria-hidden />
          </span>
        ) : (
          <>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={index === 0}
              onClick={onMoveUp}
              aria-label={`Move ${section.label} up`}
              title="Move up"
              className="size-6 text-[#75809A] hover:text-[#17213D]"
            >
              <ArrowUp className="size-3.5" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={index === total - 1}
              onClick={onMoveDown}
              aria-label={`Move ${section.label} down`}
              title="Move down"
              className="size-6 text-[#75809A] hover:text-[#17213D]"
            >
              <ArrowDown className="size-3.5" aria-hidden />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function PreviewSectionOrderPanel({
  sections,
  activeSectionId,
  saving,
  saved,
  onSelectSection,
  onReorder,
  onMove,
  onClose,
}: PreviewSectionOrderPanelProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    onReorder(String(active.id), String(over.id));
  };

  return (
    <aside
      aria-label="Section order"
      className="rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] p-3.5 lg:sticky lg:top-20 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-[#17213D]">
            Section order
          </h2>
          <p className="text-xs text-[#75809A]">
            Drag or use arrows to reorder sections. Click any section to jump to
            it.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#75809A] ring-1 ring-[#E5E9F2]">
            {sections.length}
          </span>
          {onClose ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              aria-label="Close section order"
              title="Close section order"
              className="size-6 text-[#75809A] hover:text-[#17213D]"
            >
              <X className="size-3.5" aria-hidden />
            </Button>
          ) : null}
        </div>
      </div>

      {saving || saved ? (
        <div className="mb-2.5 flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
          <Check className="size-3.5" aria-hidden />
          {saving ? 'Saving order…' : 'Order saved to draft'}
        </div>
      ) : null}

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-1.5">
            {sections.map((section, idx) => (
              <SortableSectionRow
                key={section.id}
                section={section}
                index={idx}
                total={sections.length}
                isActive={activeSectionId === section.id}
                onSelect={() => onSelectSection(section.id)}
                onMoveUp={() => onMove(section.id, 'up')}
                onMoveDown={() => onMove(section.id, 'down')}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </aside>
  );
}
