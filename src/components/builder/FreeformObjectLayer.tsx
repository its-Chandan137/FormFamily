'use client';

import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDownToLine,
  ArrowUpToLine,
  ExternalLink,
  ImagePlus,
  Move,
  Trash2,
} from 'lucide-react';
import type { FreeformBlock } from '@/types';
import { sanitizeHtml } from '@/lib/sanitize-html';
import { cn } from '@/lib/utils';
import { WordRichTextEditor } from './WordRichTextEditor';

interface FreeformObjectLayerProps {
  blocks: FreeformBlock[];
  editable?: boolean;
  onChangeBlocks?: (next: FreeformBlock[]) => void;
  /** Minimum height of the freeform overlay container when blocks exist */
  minHeight?: number;
  /** Overlay across the entire parent section instead of sitting below flow content */
  overlay?: boolean;
}

export function getFreeformMinHeight(blocks: FreeformBlock[]): number {
  return blocks.reduce((acc, b) => {
    const y = b.y ?? 0;
    const h = b.height ?? (b.kind === 'image' ? 120 : 32);
    return Math.max(acc, y + h + 8);
  }, 0);
}

type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export function FreeformObjectLayer({
  blocks,
  editable = false,
  onChangeBlocks,
  minHeight = 0,
  overlay = false,
}: FreeformObjectLayerProps) {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [liveOverrides, setLiveOverrides] = useState<
    Record<string, Partial<FreeformBlock>>
  >({});

  React.useEffect(() => {
    if (!editable || !selectedBlockId) return;
    const onDocPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.tagName === 'OPTION' || target?.tagName === 'SELECT') return;
      if (!target?.closest('[data-freeform-block]')) {
        setSelectedBlockId(null);
      }
    };
    window.addEventListener('pointerdown', onDocPointerDown);
    return () => window.removeEventListener('pointerdown', onDocPointerDown);
  }, [editable, selectedBlockId]);

  if (blocks.length === 0 && !editable) return null;

  const updateBlock = (id: string, patch: Partial<FreeformBlock>) => {
    if (!onChangeBlocks) return;
    onChangeBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const removeBlock = (id: string) => {
    if (!onChangeBlocks) return;
    onChangeBlocks(blocks.filter((b) => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const startDragMove = (e: React.PointerEvent, block: FreeformBlock) => {
    if (!editable || !onChangeBlocks) return;
    e.stopPropagation();
    e.preventDefault();
    setSelectedBlockId(block.id);

    const container = (e.currentTarget as HTMLElement).closest(
      '[data-freeform-layer]',
    );
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = block.x;
    const origY = block.y;

    let latestX = origX;
    let latestY = origY;

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / Math.max(rect.width, 1)) * 100;
      const dyPx = ev.clientY - startY;
      latestX = Math.max(
        0,
        Math.min(98, Math.round((origX + dxPct) * 10) / 10),
      );
      latestY = Math.max(0, Math.round(origY + dyPx));
      setLiveOverrides((prev) => ({
        ...prev,
        [block.id]: { x: latestX, y: latestY },
      }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setLiveOverrides((prev) => {
        const next = { ...prev };
        delete next[block.id];
        return next;
      });
      updateBlock(block.id, { x: latestX, y: latestY });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startResize = (
    e: React.PointerEvent,
    block: FreeformBlock,
    dir: ResizeDir,
  ) => {
    if (!editable || !onChangeBlocks) return;
    e.stopPropagation();
    e.preventDefault();
    setSelectedBlockId(block.id);

    const container = (e.currentTarget as HTMLElement).closest(
      '[data-freeform-layer]',
    );
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origW = block.width || 240;
    const origH = block.height || (block.kind === 'image' ? 180 : 100);
    const origX = block.x;
    const origY = block.y;

    let nextW = origW;
    let nextH = origH;
    let nextX = origX;
    let nextY = origY;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;

      if (dir.includes('e')) {
        nextW = Math.max(16, Math.round(origW + dx));
      }
      if (dir.includes('w')) {
        const candidateW = Math.max(16, Math.round(origW - dx));
        const actualDx = origW - candidateW;
        nextW = candidateW;
        nextX = Math.max(
          0,
          Math.min(
            98,
            Math.round(
              (origX + (actualDx / Math.max(rect.width, 1)) * 100) * 10,
            ) / 10,
          ),
        );
      }
      if (dir.includes('s')) {
        nextH = Math.max(16, Math.round(origH + dy));
      }
      if (dir.includes('n')) {
        const candidateH = Math.max(16, Math.round(origH - dy));
        const actualDy = origH - candidateH;
        nextH = candidateH;
        nextY = Math.max(0, Math.round(origY + actualDy));
      }

      setLiveOverrides((prev) => ({
        ...prev,
        [block.id]: { x: nextX, y: nextY, width: nextW, height: nextH },
      }));
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setLiveOverrides((prev) => {
        const next = { ...prev };
        delete next[block.id];
        return next;
      });
      updateBlock(block.id, {
        x: nextX,
        y: nextY,
        width: nextW,
        height: nextH,
      });
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleImageFile = (blockId: string, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateBlock(blockId, { imageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  // Compute needed height so blocks never clip off the bottom
  const maxBlockBottom = blocks.reduce((acc, b) => {
    const ov = liveOverrides[b.id];
    const y = ov?.y ?? b.y;
    const h = ov?.height ?? b.height ?? (b.kind === 'image' ? 180 : 110);
    return Math.max(acc, y + h + 24);
  }, minHeight);

  if (blocks.length === 0) return null;

  return (
    <div
      data-freeform-layer
      style={overlay ? undefined : { minHeight: `${maxBlockBottom}px` }}
      className={cn(
        overlay
          ? 'pointer-events-none absolute inset-0 z-20'
          : 'relative w-full',
        !overlay && editable
          ? 'mt-3 rounded-lg border border-dashed border-slate-300/70'
          : '',
      )}
      onClick={() => !overlay && editable && setSelectedBlockId(null)}
    >
      {blocks.map((rawBlock) => {
        const block = { ...rawBlock, ...(liveOverrides[rawBlock.id] ?? {}) };
        const isSelected = editable && selectedBlockId === block.id;

        return (
          <div
            key={block.id}
            data-freeform-block
            style={{
              position: 'absolute',
              left: `${block.x}%`,
              top: `${block.y}px`,
              width: `${block.width}px`,
              height: block.height ? `${block.height}px` : undefined,
              zIndex: isSelected
                ? Math.max(50, block.zIndex ?? 10)
                : (block.zIndex ?? 10),
            }}
            onPointerDown={(e) => {
              if (!editable || !isSelected) return;
              const target = e.target as HTMLElement | null;
              if (target?.closest('[data-freeform-toolbar]')) return;
              startDragMove(e, rawBlock);
            }}
            onClick={(e) => {
              if (!editable) return;
              e.stopPropagation();
              setSelectedBlockId(block.id);
            }}
            className={cn(
              'group/obj pointer-events-auto transition-shadow',
              editable && 'cursor-default',
              isSelected
                ? 'shadow-lg ring-2 ring-[#2563EB]'
                : editable
                  ? 'hover:ring-1 hover:ring-[#2563EB]/60'
                  : '',
            )}
          >
            {editable && isSelected ? (
              <div
                data-freeform-toolbar
                className={cn(
                  'absolute left-0 z-30 flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-xs whitespace-nowrap shadow-md',
                  block.y < 44 ? 'top-full mt-2' : '-top-10',
                )}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onPointerDown={(e) => startDragMove(e, rawBlock)}
                  className="inline-flex cursor-grab items-center gap-1 rounded px-1.5 py-0.5 font-medium text-slate-700 hover:bg-slate-100 active:cursor-grabbing"
                  title="Drag anywhere"
                >
                  <Move className="size-3.5" />
                  Move
                </button>
                <div className="h-3.5 w-px bg-slate-200" />
                <button
                  type="button"
                  title="Align left"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100"
                  onClick={() => updateBlock(block.id, { x: 2 })}
                >
                  <AlignLeft className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Center horizontally"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100"
                  onClick={() => updateBlock(block.id, { x: 35 })}
                >
                  <AlignCenter className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Align right"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100"
                  onClick={() => updateBlock(block.id, { x: 68 })}
                >
                  <AlignRight className="size-3.5" />
                </button>
                <div className="h-3.5 w-px bg-slate-200" />
                <button
                  type="button"
                  title="Bring forward"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100"
                  onClick={() =>
                    updateBlock(block.id, {
                      zIndex: (block.zIndex ?? 10) + 1,
                    })
                  }
                >
                  <ArrowUpToLine className="size-3.5" />
                </button>
                <button
                  type="button"
                  title="Send backward"
                  className="rounded p-1 text-slate-600 hover:bg-slate-100"
                  onClick={() =>
                    updateBlock(block.id, {
                      zIndex: Math.max(1, (block.zIndex ?? 10) - 1),
                    })
                  }
                >
                  <ArrowDownToLine className="size-3.5" />
                </button>

                {block.kind === 'image' ? (
                  <>
                    <div className="h-3.5 w-px bg-slate-200" />
                    <label
                      title="Upload picture"
                      className="inline-flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-slate-700 hover:bg-slate-100"
                    >
                      <ImagePlus className="size-3.5" />
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleImageFile(block.id, e.target.files?.[0])
                        }
                      />
                    </label>
                    <button
                      type="button"
                      className="rounded px-1.5 py-0.5 text-slate-600 hover:bg-slate-100"
                      onClick={() => {
                        const url = window.prompt(
                          'Paste image URL',
                          block.imageUrl ?? '',
                        );
                        if (url !== null) {
                          updateBlock(block.id, { imageUrl: url.trim() });
                        }
                      }}
                    >
                      URL
                    </button>
                    <select
                      aria-label="Image fit"
                      className="h-6 rounded border border-slate-200 bg-white px-1 text-[11px]"
                      value={block.objectFit ?? 'contain'}
                      onChange={(e) =>
                        updateBlock(block.id, {
                          objectFit: e.target.value as
                            'contain' | 'cover' | 'fill',
                        })
                      }
                    >
                      <option value="contain">Fit</option>
                      <option value="cover">Crop</option>
                      <option value="fill">Stretch</option>
                    </select>
                    <button
                      type="button"
                      title={
                        block.linkUrl
                          ? `Click link: ${block.linkUrl}`
                          : 'Add click link URL'
                      }
                      className={cn(
                        'inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px]',
                        block.linkUrl
                          ? 'bg-blue-50 font-medium text-blue-600'
                          : 'text-slate-600 hover:bg-slate-100',
                      )}
                      onClick={() => {
                        const url = window.prompt(
                          'Open link when image is clicked (leave blank to remove)',
                          block.linkUrl ?? '',
                        );
                        if (url !== null) {
                          updateBlock(block.id, { linkUrl: url.trim() });
                        }
                      }}
                    >
                      <ExternalLink className="size-3" />
                      <span>{block.linkUrl ? 'Linked' : 'Link'}</span>
                    </button>
                  </>
                ) : block.kind === 'button' ? (
                  <>
                    <div className="h-3.5 w-px bg-slate-200" />
                    <input
                      type="text"
                      value={block.href ?? '#apply'}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) =>
                        updateBlock(block.id, { href: e.target.value })
                      }
                      placeholder="#apply or https://..."
                      className="h-6 w-28 rounded border border-slate-200 bg-white px-1.5 text-[11px] text-slate-700"
                      title="Button link URL"
                    />
                    <label
                      title="Button background color"
                      className="inline-flex cursor-pointer items-center gap-1 rounded px-1 text-[11px] text-slate-600 hover:bg-slate-100"
                    >
                      <span>Bg</span>
                      <input
                        type="color"
                        className="size-4 cursor-pointer border-0 bg-transparent p-0"
                        value={block.backgroundColor || '#2563EB'}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            backgroundColor: e.target.value,
                          })
                        }
                      />
                    </label>
                    <label
                      title="Button text color"
                      className="inline-flex cursor-pointer items-center gap-1 rounded px-1 text-[11px] text-slate-600 hover:bg-slate-100"
                    >
                      <span>Text</span>
                      <input
                        type="color"
                        className="size-4 cursor-pointer border-0 bg-transparent p-0"
                        value={block.textColor || '#ffffff'}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            textColor: e.target.value,
                          })
                        }
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <div className="h-3.5 w-px bg-slate-200" />
                    <label
                      title="Box background color"
                      className="inline-flex cursor-pointer items-center gap-1 rounded px-1 text-[11px] text-slate-600 hover:bg-slate-100"
                    >
                      <span>Bg</span>
                      <input
                        type="color"
                        className="size-4 cursor-pointer border-0 bg-transparent p-0"
                        value={block.backgroundColor || '#ffffff'}
                        onChange={(e) =>
                          updateBlock(block.id, {
                            backgroundColor: e.target.value,
                          })
                        }
                      />
                    </label>
                    {block.backgroundColor ? (
                      <button
                        type="button"
                        className="rounded px-1 text-[11px] text-slate-500 hover:bg-slate-100"
                        onClick={() =>
                          updateBlock(block.id, { backgroundColor: '' })
                        }
                      >
                        Clear
                      </button>
                    ) : null}
                  </>
                )}

                <div className="h-3.5 w-px bg-slate-200" />
                <button
                  type="button"
                  title="Delete object"
                  className="rounded p-1 text-red-600 hover:bg-red-50"
                  onClick={() => removeBlock(block.id)}
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ) : null}

            {/* Drag handle strip when hovered (even before selecting) */}
            {editable ? (
              <div
                onPointerDown={(e) => startDragMove(e, rawBlock)}
                title="Drag to move anywhere"
                className="absolute -top-2.5 left-1/2 z-20 hidden -translate-x-1/2 cursor-grab items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-medium text-slate-600 shadow-xs group-hover/obj:flex active:cursor-grabbing"
              >
                <Move className="size-2.5" />
                Drag
              </div>
            ) : null}

            {/* Content */}
            {block.kind === 'image' ? (
              <div
                onPointerDown={(e) => {
                  if (editable && isSelected) startDragMove(e, rawBlock);
                }}
                style={{
                  borderRadius: `${block.borderRadius ?? 8}px`,
                }}
                className={cn(
                  'h-full w-full overflow-hidden',
                  block.shadow && 'shadow-md',
                  !block.imageUrl &&
                    'flex min-h-[120px] flex-col items-center justify-center border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500',
                )}
              >
                {block.imageUrl ? (
                  (() => {
                    const imgEl = (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={block.imageUrl}
                        alt={block.imageAlt || 'Image'}
                        draggable={false}
                        style={{
                          objectFit: block.objectFit ?? 'contain',
                          borderRadius: `${block.borderRadius ?? 8}px`,
                        }}
                        className="h-full w-full select-none"
                      />
                    );
                    if (!editable && block.linkUrl?.trim()) {
                      const href = block.linkUrl.trim();
                      const isHash = href.startsWith('#');
                      return (
                        <a
                          href={href}
                          target={isHash ? undefined : '_blank'}
                          rel={isHash ? undefined : 'noopener noreferrer'}
                          className="block h-full w-full"
                        >
                          {imgEl}
                        </a>
                      );
                    }
                    return imgEl;
                  })()
                ) : (
                  <div className="space-y-2">
                    <ImagePlus className="mx-auto size-6 text-slate-400" />
                    <p>Click to upload or paste image URL</p>
                  </div>
                )}
              </div>
            ) : block.kind === 'button' ? (
              editable ? (
                <div
                  style={{
                    backgroundColor: block.backgroundColor || '#2563EB',
                    color: block.textColor || '#ffffff',
                    borderRadius: `${block.borderRadius ?? 9999}px`,
                  }}
                  className="flex h-full w-full items-center justify-center px-4 shadow-xs"
                >
                  <input
                    type="text"
                    value={block.label ?? 'Button'}
                    onPointerDown={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      updateBlock(block.id, { label: e.target.value })
                    }
                    placeholder="Button text"
                    style={{ color: block.textColor || '#ffffff' }}
                    className="w-full bg-transparent text-center text-xs font-semibold focus:outline-none"
                  />
                </div>
              ) : (
                <a
                  href={block.href || '#apply'}
                  style={{
                    backgroundColor: block.backgroundColor || '#2563EB',
                    color: block.textColor || '#ffffff',
                    borderRadius: `${block.borderRadius ?? 9999}px`,
                  }}
                  className="flex h-full w-full items-center justify-center px-4 text-center text-xs font-semibold shadow-xs transition hover:brightness-110"
                >
                  {block.label || 'Button'}
                </a>
              )
            ) : editable ? (
              <div
                style={{
                  backgroundColor: block.backgroundColor || 'transparent',
                  padding: `${block.padding ?? (block.backgroundColor ? 8 : 0)}px`,
                  borderRadius: `${block.borderRadius ?? 8}px`,
                }}
                className="h-full w-full"
              >
                <WordRichTextEditor
                  value={block.html ?? '<p>New text box</p>'}
                  onChange={(html) => updateBlock(block.id, { html })}
                  placeholder="Type text..."
                  compact
                  editorClassName="min-h-[24px]"
                  floatingToolbar="bottom"
                />
              </div>
            ) : (
              <div
                style={{
                  backgroundColor: block.backgroundColor || 'transparent',
                  padding: `${block.padding ?? (block.backgroundColor ? 8 : 0)}px`,
                  borderRadius: `${block.borderRadius ?? 8}px`,
                }}
                className="max-w-none whitespace-pre-wrap [&_a]:underline [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_li>p]:inline [&_ol]:list-inside [&_ol]:list-decimal [&_ol]:pl-4 [&_p]:m-0 [&_ul]:list-inside [&_ul]:list-disc [&_ul]:pl-4"
                dangerouslySetInnerHTML={{
                  __html: sanitizeHtml(block.html ?? ''),
                }}
              />
            )}

            {/* 8 Resize handles when selected */}
            {editable && isSelected
              ? (
                  [
                    {
                      dir: 'nw',
                      cls: '-top-1.5 -left-1.5 cursor-nwse-resize',
                    },
                    {
                      dir: 'n',
                      cls: '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
                    },
                    {
                      dir: 'ne',
                      cls: '-top-1.5 -right-1.5 cursor-nesw-resize',
                    },
                    {
                      dir: 'e',
                      cls: 'top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize',
                    },
                    {
                      dir: 'se',
                      cls: '-right-1.5 -bottom-1.5 cursor-nwse-resize',
                    },
                    {
                      dir: 's',
                      cls: '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
                    },
                    {
                      dir: 'sw',
                      cls: '-bottom-1.5 -left-1.5 cursor-nesw-resize',
                    },
                    {
                      dir: 'w',
                      cls: 'top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize',
                    },
                  ] as Array<{ dir: ResizeDir; cls: string }>
                ).map(({ dir, cls }) => (
                  <div
                    key={dir}
                    onPointerDown={(e) => startResize(e, rawBlock, dir)}
                    className={cn(
                      'absolute z-30 size-3 rounded-full border-2 border-[#2563EB] bg-white shadow-xs',
                      cls,
                    )}
                  />
                ))
              : null}
          </div>
        );
      })}
    </div>
  );
}
