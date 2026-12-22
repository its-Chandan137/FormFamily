'use client';

import {
  BookOpen,
  FileText,
  ImagePlus,
  Layers,
  Move,
  Paintbrush,
  PanelRightClose,
  Sparkles,
  Type,
} from 'lucide-react';

const GUIDE_ITEMS = [
  {
    icon: Layers,
    title: '1. Four Simple Categories',
    description:
      'Every section belongs to Header, Body, Embedded Form, or Footer. Switch any section’s category from its top bar, or click + Add Section below the page.',
  },
  {
    icon: Sparkles,
    title: '2. Turn Body Into Any Section',
    description:
      'Use the Style dropdown on any Body section to transform it into a Freeform Canvas, Hero Banner, Testimonial, Sponsors / Logos, Stats, FAQ Accordion, and more.',
  },
  {
    icon: Type,
    title: '3. Edit Text Like MS Word',
    description:
      'Click directly into any text on the page to type. Highlight just a word or sentence to change its font, size, color, highlight, bold, italic, underline, or alignment.',
  },
  {
    icon: ImagePlus,
    title: '4. Add & Resize Pictures Anywhere',
    description:
      'Click + Picture or + Text Box in a section’s toolbar. Drag any object left, right, or anywhere on the section, and pull its corner or edge handles to resize it.',
  },
  {
    icon: Move,
    title: '5. Reorder & Organize Sections',
    description:
      'Use the up/down arrows, duplicate, hide, or delete buttons on the top right of any section bar to arrange your page.',
  },
  {
    icon: Paintbrush,
    title: '6. Custom Section Backgrounds',
    description:
      'Click Background in any section’s toolbar to apply a solid color, multi-color gradient, or background photo with an adjustable dark/light overlay.',
  },
  {
    icon: FileText,
    title: '7. Embedded Form Fields',
    description:
      'In an Embedded Form section, click + Add Field to insert inputs, edit labels and placeholders inline, toggle Required, or reorder fields.',
  },
];

export function EditingGuidePanel({ onHide }: { onHide?: () => void }) {
  return (
    <aside
      aria-label="Editing Guide"
      className="dark:border-border dark:bg-card flex h-full min-h-0 flex-col rounded-xl border border-[#E2E8F0] bg-white shadow-xs"
    >
      {/* Single Tab Header */}
      <div className="dark:border-border flex h-12 shrink-0 items-center justify-between border-b border-[#E2E8F0] px-4">
        <div className="relative flex h-12 items-center gap-2 text-sm font-semibold text-[#2563EB]">
          <BookOpen className="size-4" />
          <span>Editing Guide</span>
          <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#2563EB]" />
        </div>
        {onHide ? (
          <button
            type="button"
            onClick={onHide}
            aria-label="Hide Editing Guide"
            title="Stash Editing Guide"
            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <PanelRightClose className="size-4" />
          </button>
        ) : null}
      </div>

      {/* Guide Content */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-xs leading-relaxed text-slate-700">
          Everything on the page is directly editable. Click any text, picture,
          or section toolbar to customize it—no side menus needed!
        </div>

        <div className="space-y-2.5">
          {GUIDE_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#17213D]">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB]">
                    <Icon className="size-3.5" />
                  </span>
                  <span>{item.title}</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#4B587C]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
