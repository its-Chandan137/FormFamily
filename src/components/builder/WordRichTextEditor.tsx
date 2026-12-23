'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EditorContent, useEditor } from '@tiptap/react';
import { Extension, Mark, mergeAttributes } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Strikethrough,
  Underline as UnderlineIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const UnderlineMark = Mark.create({
  name: 'underline',
  parseHTML() {
    return [
      { tag: 'u' },
      {
        style: 'text-decoration',
        getAttrs: (value) =>
          typeof value === 'string' && value.includes('underline') ? {} : false,
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['u', mergeAttributes(HTMLAttributes), 0];
  },
});

const InlineStyleMark = Mark.create({
  name: 'inlineStyle',
  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).style.color || null,
        renderHTML: (attrs) =>
          attrs.color ? { style: `color: ${String(attrs.color)}` } : {},
      },
      backgroundColor: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).style.backgroundColor || null,
        renderHTML: (attrs) =>
          attrs.backgroundColor
            ? { style: `background-color: ${String(attrs.backgroundColor)}` }
            : {},
      },
      fontSize: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).style.fontSize || null,
        renderHTML: (attrs) =>
          attrs.fontSize
            ? { style: `font-size: ${String(attrs.fontSize)}` }
            : {},
      },
      fontFamily: {
        default: null,
        parseHTML: (el) => (el as HTMLElement).style.fontFamily || null,
        renderHTML: (attrs) =>
          attrs.fontFamily
            ? { style: `font-family: ${String(attrs.fontFamily)}` }
            : {},
      },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'span[style]',
        getAttrs: (el) => {
          const st = (el as HTMLElement).style;
          if (
            !st.color &&
            !st.backgroundColor &&
            !st.fontSize &&
            !st.fontFamily
          ) {
            return false;
          }
          return {};
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0];
  },
});

const TextAlignExtension = Extension.create({
  name: 'textAlign',
  addGlobalAttributes() {
    return [
      {
        types: [
          'heading',
          'paragraph',
          'listItem',
          'bulletList',
          'orderedList',
        ],
        attributes: {
          textAlign: {
            default: null,
            parseHTML: (el) => (el as HTMLElement).style.textAlign || null,
            renderHTML: (attrs) =>
              attrs.textAlign
                ? { style: `text-align: ${String(attrs.textAlign)}` }
                : {},
          },
        },
      },
    ];
  },
});

const FONT_FAMILIES = [
  { label: 'Default font', value: '' },
  { label: 'Inter', value: "'Inter', sans-serif" },
  { label: 'Exo', value: "'Exo', sans-serif" },
  { label: 'Poppins', value: "'Poppins', sans-serif" },
  { label: 'Montserrat', value: "'Montserrat', sans-serif" },
  { label: 'Playfair Display', value: "'Playfair Display', serif" },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Monospace', value: 'ui-monospace, monospace' },
];

const FONT_SIZES = [
  { label: 'Size', value: '' },
  { label: '12px', value: '12px' },
  { label: '14px', value: '14px' },
  { label: '16px', value: '16px' },
  { label: '18px', value: '18px' },
  { label: '20px', value: '20px' },
  { label: '24px', value: '24px' },
  { label: '30px', value: '30px' },
  { label: '36px', value: '36px' },
  { label: '48px', value: '48px' },
];

export interface WordRichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  editorClassName?: string;
  /** Always show toolbar instead of only on focus */
  alwaysShowToolbar?: boolean;
  compact?: boolean;
  /** Where to position the formatting toolbar ('top' | 'bottom' float without shifting layout) */
  floatingToolbar?: 'top' | 'bottom' | 'inline';
}

export function WordRichTextEditor({
  value,
  onChange,
  placeholder,
  disabled = false,
  className,
  editorClassName,
  alwaysShowToolbar = false,
  compact = false,
  floatingToolbar,
}: WordRichTextEditorProps) {
  const toolbarMode = floatingToolbar ?? (alwaysShowToolbar ? 'inline' : 'top');
  const [focused, setFocused] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const pickingColorRef = useRef(false);
  const savedSelectionRef = useRef<{ from: number; to: number } | null>(null);
  const [portalPos, setPortalPos] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    maxWidth: number;
  } | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      UnderlineMark,
      InlineStyleMark,
      TextAlignExtension,
      Link.configure({
        openOnClick: false,
        autolink: true,
        linkOnPaste: true,
        HTMLAttributes: { rel: 'noopener noreferrer nofollow' },
      }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: cn(
          'max-w-none focus:outline-none [&_a]:text-inherit [&_a]:underline [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_li>p]:inline [&_ol]:list-inside [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_ul]:list-inside [&_ul]:list-disc [&_ul]:pl-4',
          compact ? 'min-h-[24px]' : 'min-h-[80px]',
          editorClassName,
        ),
        'data-placeholder': placeholder ?? '',
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    onFocus: () => setFocused(true),
  });

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if ((value || '') !== current) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [disabled, editor]);

  const showToolbar =
    Boolean(editor) && !disabled && (alwaysShowToolbar || focused);

  useEffect(() => {
    if (!showToolbar || toolbarMode === 'inline') return;
    const updatePos = () => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return;
      const maxWidth = Math.min(560, window.innerWidth - 24);
      const left = Math.max(
        12,
        Math.min(window.innerWidth - maxWidth - 12, rect.left),
      );
      if (toolbarMode === 'bottom') {
        const fitsBelow = rect.bottom + 110 < window.innerHeight;
        setPortalPos(
          fitsBelow
            ? { top: rect.bottom + 8, left, maxWidth }
            : { bottom: window.innerHeight - rect.top + 8, left, maxWidth },
        );
      } else {
        const fitsAbove = rect.top > 120;
        setPortalPos(
          fitsAbove
            ? { bottom: window.innerHeight - rect.top + 8, left, maxWidth }
            : { top: rect.bottom + 8, left, maxWidth },
        );
      }
    };
    updatePos();
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [showToolbar, toolbarMode]);

  if (!editor) {
    return (
      <div
        className={cn(
          'rounded-md border border-dashed border-slate-200 bg-slate-50/40 p-2 text-sm text-slate-400',
          className,
        )}
      >
        {placeholder || 'Loading editor...'}
      </div>
    );
  }

  const inlineAttrs = editor.getAttributes('inlineStyle') as {
    color?: string;
    backgroundColor?: string;
    fontSize?: string;
    fontFamily?: string;
  };

  const applyInlineStyle = (
    patch: Record<string, string | null>,
    restoreSelection = false,
  ) => {
    const merged = {
      color: inlineAttrs.color ?? null,
      backgroundColor: inlineAttrs.backgroundColor ?? null,
      fontSize: inlineAttrs.fontSize ?? null,
      fontFamily: inlineAttrs.fontFamily ?? null,
      ...patch,
    };
    const hasAny = Object.values(merged).some(Boolean);
    const chain = editor.chain().focus();
    if (restoreSelection && savedSelectionRef.current) {
      chain.setTextSelection(savedSelectionRef.current);
    }
    if (!hasAny) {
      chain.unsetMark('inlineStyle').run();
    } else {
      chain.setMark('inlineStyle', merged).run();
    }
  };

  const setAlign = (align: 'left' | 'center' | 'right') => {
    editor
      .chain()
      .focus()
      .updateAttributes('paragraph', { textAlign: align })
      .updateAttributes('heading', { textAlign: align })
      .updateAttributes('listItem', { textAlign: align })
      .updateAttributes('bulletList', { textAlign: align })
      .updateAttributes('orderedList', { textAlign: align })
      .run();
  };

  const isAlignActive = (align: 'left' | 'center' | 'right') =>
    editor.isActive({ textAlign: align }) ||
    editor.isActive('listItem', { textAlign: align }) ||
    editor.isActive('bulletList', { textAlign: align }) ||
    editor.isActive('orderedList', { textAlign: align });

  const setLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Enter link URL', previous ?? 'https://');
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: url.trim() })
      .run();
  };

  const btnCls = (active: boolean) =>
    cn(
      'inline-flex h-7 min-w-7 items-center justify-center rounded px-1.5 text-xs font-medium transition-colors',
      active ? 'bg-[#2563EB] text-white' : 'text-slate-700 hover:bg-slate-100',
    );

  return (
    <div
      ref={wrapperRef}
      className={cn('group relative', className)}
      onPointerDown={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onFocusCapture={() => setFocused(true)}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && focused) {
          setFocused(false);
        }
      }}
      onBlurCapture={(e) => {
        if (pickingColorRef.current) return;
        const next = e.relatedTarget as Node | null;
        if (
          next &&
          (wrapperRef.current?.contains(next) ||
            toolbarRef.current?.contains(next))
        ) {
          return;
        }
        setTimeout(() => {
          if (pickingColorRef.current) return;
          const active = document.activeElement;
          if (
            !wrapperRef.current?.contains(active) &&
            !toolbarRef.current?.contains(active)
          ) {
            setFocused(false);
          }
        }, 120);
      }}
    >
      {(() => {
        if (!showToolbar) return null;
        const toolbarNode = (
          <div
            ref={toolbarRef}
            style={
              toolbarMode !== 'inline' && portalPos
                ? {
                    position: 'fixed',
                    left: `${portalPos.left}px`,
                    maxWidth: `${portalPos.maxWidth}px`,
                    ...(portalPos.top !== undefined
                      ? { top: `${portalPos.top}px` }
                      : {}),
                    ...(portalPos.bottom !== undefined
                      ? { bottom: `${portalPos.bottom}px` }
                      : {}),
                  }
                : undefined
            }
            className={cn(
              'z-[9999] flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-white/95 p-1.5 shadow-xl backdrop-blur-xs',
              toolbarMode === 'inline' && 'relative z-30 mb-2',
            )}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => {
              e.stopPropagation();
              // Keep selection active when clicking toolbar controls except selects/color inputs
              const tag = (e.target as HTMLElement).tagName;
              if (tag !== 'SELECT' && tag !== 'INPUT' && tag !== 'OPTION') {
                e.preventDefault();
              }
            }}
          >
            <select
              aria-label="Text style"
              className="h-7 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-700"
              value={
                editor.isActive('heading', { level: 1 })
                  ? 'h1'
                  : editor.isActive('heading', { level: 2 })
                    ? 'h2'
                    : editor.isActive('heading', { level: 3 })
                      ? 'h3'
                      : 'p'
              }
              onChange={(e) => {
                const v = e.target.value;
                if (v === 'p') editor.chain().focus().setParagraph().run();
                else if (v === 'h1')
                  editor.chain().focus().setHeading({ level: 1 }).run();
                else if (v === 'h2')
                  editor.chain().focus().setHeading({ level: 2 }).run();
                else if (v === 'h3')
                  editor.chain().focus().setHeading({ level: 3 }).run();
              }}
            >
              <option value="p">Normal</option>
              <option value="h1">Heading 1</option>
              <option value="h2">Heading 2</option>
              <option value="h3">Heading 3</option>
            </select>

            <select
              aria-label="Font family"
              className="h-7 max-w-[110px] rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-700"
              value={inlineAttrs.fontFamily ?? ''}
              onChange={(e) =>
                applyInlineStyle({ fontFamily: e.target.value || null })
              }
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f.label} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Font size"
              className="h-7 rounded border border-slate-200 bg-white px-1.5 text-xs text-slate-700"
              value={inlineAttrs.fontSize ?? ''}
              onChange={(e) =>
                applyInlineStyle({ fontSize: e.target.value || null })
              }
            >
              {FONT_SIZES.map((s) => (
                <option key={s.label} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <div className="mx-0.5 h-4 w-px bg-slate-200" />

            <button
              type="button"
              title="Bold"
              className={btnCls(editor.isActive('bold'))}
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <Bold className="size-3.5" />
            </button>
            <button
              type="button"
              title="Italic"
              className={btnCls(editor.isActive('italic'))}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <Italic className="size-3.5" />
            </button>
            <button
              type="button"
              title="Underline"
              className={btnCls(editor.isActive('underline'))}
              onClick={() =>
                editor.chain().focus().toggleMark('underline').run()
              }
            >
              <UnderlineIcon className="size-3.5" />
            </button>
            <button
              type="button"
              title="Strikethrough"
              className={btnCls(editor.isActive('strike'))}
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <Strikethrough className="size-3.5" />
            </button>

            <div className="mx-0.5 h-4 w-px bg-slate-200" />

            <label
              title="Text color (selected text)"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded px-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              onPointerDown={() => {
                pickingColorRef.current = true;
                const { from, to } = editor.state.selection;
                savedSelectionRef.current = { from, to };
              }}
            >
              <span
                className="border-b-2 px-0.5"
                style={{ borderColor: inlineAttrs.color || '#0f172a' }}
              >
                A
              </span>
              <input
                type="color"
                className="size-4 cursor-pointer border-0 bg-transparent p-0"
                value={inlineAttrs.color || '#0f172a'}
                onInput={(e) =>
                  applyInlineStyle(
                    { color: (e.target as HTMLInputElement).value },
                    true,
                  )
                }
                onChange={(e) => {
                  applyInlineStyle({ color: e.target.value }, true);
                  pickingColorRef.current = false;
                }}
                onBlur={() => {
                  pickingColorRef.current = false;
                }}
              />
            </label>

            <label
              title="Highlight color (selected text)"
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded px-1.5 text-xs text-slate-700 hover:bg-slate-100"
              onPointerDown={() => {
                pickingColorRef.current = true;
                const { from, to } = editor.state.selection;
                savedSelectionRef.current = { from, to };
              }}
            >
              <Highlighter className="size-3.5" />
              <input
                type="color"
                className="size-4 cursor-pointer border-0 bg-transparent p-0"
                value={inlineAttrs.backgroundColor || '#fef08a'}
                onInput={(e) =>
                  applyInlineStyle(
                    { backgroundColor: (e.target as HTMLInputElement).value },
                    true,
                  )
                }
                onChange={(e) => {
                  applyInlineStyle({ backgroundColor: e.target.value }, true);
                  pickingColorRef.current = false;
                }}
                onBlur={() => {
                  pickingColorRef.current = false;
                }}
              />
            </label>

            <div className="mx-0.5 h-4 w-px bg-slate-200" />

            <button
              type="button"
              title="Align left"
              className={btnCls(isAlignActive('left'))}
              onClick={() => setAlign('left')}
            >
              <AlignLeft className="size-3.5" />
            </button>
            <button
              type="button"
              title="Align center"
              className={btnCls(isAlignActive('center'))}
              onClick={() => setAlign('center')}
            >
              <AlignCenter className="size-3.5" />
            </button>
            <button
              type="button"
              title="Align right"
              className={btnCls(isAlignActive('right'))}
              onClick={() => setAlign('right')}
            >
              <AlignRight className="size-3.5" />
            </button>

            <div className="mx-0.5 h-4 w-px bg-slate-200" />

            <button
              type="button"
              title="Bullet list"
              className={btnCls(editor.isActive('bulletList'))}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <List className="size-3.5" />
            </button>
            <button
              type="button"
              title="Numbered list"
              className={btnCls(editor.isActive('orderedList'))}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
            >
              <ListOrdered className="size-3.5" />
            </button>
            <button
              type="button"
              title="Insert link"
              className={btnCls(editor.isActive('link'))}
              onClick={setLink}
            >
              <Link2 className="size-3.5" />
            </button>
            <button
              type="button"
              title="Clear formatting on selection"
              className={btnCls(false)}
              onClick={() =>
                editor.chain().focus().unsetAllMarks().clearNodes().run()
              }
            >
              <Eraser className="size-3.5" />
            </button>
          </div>
        );
        if (toolbarMode === 'inline') return toolbarNode;
        if (!portalPos || typeof document === 'undefined') return null;
        return createPortal(toolbarNode, document.body);
      })()}

      <div
        className={cn(
          'rounded-md transition-all',
          !disabled &&
            (focused
              ? 'ring-2 ring-[#2563EB]/40'
              : 'hover:ring-1 hover:ring-slate-300/80'),
        )}
      >
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
