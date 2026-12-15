import { START_ANCHOR } from '@/lib/constants';
import type {
  FormContent,
  FormRecord,
  LayoutElement,
  OwnField,
  ResolvedForm,
  ResolvedItem,
} from '@/types';

export function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

export function ensureDraft(form: FormRecord): FormContent {
  if (form.draft) return clone(form.draft);
  const pub = form.versions.find(
    (v) => v.id === form.publishedVersionId,
  )?.content;
  if (pub) return clone(pub);
  return {
    settings: { title: form.name },
    ownFields: [],
    elements: [],
    overrides: {},
    locks: [],
  };
}

export function getItemId(item: ResolvedItem): string {
  return item.kind === 'field' ? item.field.key : item.element.id;
}

export function isOwnCanvasItem(item: ResolvedItem, formId: string): boolean {
  if (item.kind === 'field')
    return item.field.sourceFormId === formId && item.field.origin === 'own';
  return item.sourceFormId === formId && item.origin === 'own';
}

export function isInheritedItem(item: ResolvedItem, formId: string): boolean {
  if (item.kind === 'field')
    return (
      item.field.origin === 'inherited' || item.field.sourceFormId !== formId
    );
  return item.origin === 'inherited' || item.sourceFormId !== formId;
}

export function resolvedItemLabel(item: ResolvedItem): string {
  if (item.kind === 'field') return item.field.label || item.field.key;
  switch (item.element.type) {
    case 'heading':
      return String(item.element.props.text ?? 'Heading');
    case 'section':
      return String(item.element.props.title ?? 'Section');
    case 'richtext':
      return 'Rich text';
    case 'logo':
      return 'Logo';
    case 'divider':
      return 'Divider';
    default:
      return item.element.type;
  }
}

/**
 * Compute insertAfter for dropping at a visual index in the resolved list.
 * index 0 => START_ANCHOR (top). index N => id of resolved item at N-1.
 */
export function insertAfterForIndex(
  resolved: ResolvedForm,
  index: number,
): string {
  if (index <= 0) return START_ANCHOR;
  const prev = resolved.items[index - 1];
  return prev ? getItemId(prev) : START_ANCHOR;
}

export function findOwnField(
  draft: FormContent,
  key: string,
): OwnField | undefined {
  return draft.ownFields.find((f) => f.key === key);
}

export function findOwnElement(
  draft: FormContent,
  id: string,
): LayoutElement | undefined {
  return draft.elements.find((e) => e.id === id);
}

export function removeOwnItemFromDraft(
  draft: FormContent,
  id: string,
  kind: 'field' | 'element',
): FormContent {
  const next = clone(draft);
  if (kind === 'field')
    next.ownFields = next.ownFields.filter((f) => f.key !== id);
  else next.elements = next.elements.filter((e) => e.id !== id);
  for (const f of next.ownFields)
    if (f.insertAfter === id) f.insertAfter = null;
  for (const e of next.elements) if (e.insertAfter === id) e.insertAfter = null;
  return next;
}

export function setOwnItemInsertAfter(
  draft: FormContent,
  id: string,
  kind: 'field' | 'element',
  insertAfter: string | null,
): FormContent {
  const next = clone(draft);
  if (kind === 'field') {
    const f = next.ownFields.find((x) => x.key === id);
    if (f) f.insertAfter = insertAfter;
  } else {
    const e = next.elements.find((x) => x.id === id);
    if (e) e.insertAfter = insertAfter;
  }
  return next;
}

export function upsertOwnField(
  draft: FormContent,
  field: OwnField,
): FormContent {
  const next = clone(draft);
  const idx = next.ownFields.findIndex((f) => f.key === field.key);
  if (idx === -1) next.ownFields.push(field);
  else next.ownFields[idx] = field;
  return next;
}

export function upsertOwnElement(
  draft: FormContent,
  element: LayoutElement,
): FormContent {
  const next = clone(draft);
  const idx = next.elements.findIndex((e) => e.id === element.id);
  if (idx === -1) next.elements.push(element);
  else next.elements[idx] = element;
  return next;
}

export interface ReorderResult {
  nextDraft: FormContent;
  newIndex: number;
  activeItem: ResolvedItem;
}

/**
 * Reorder a resolved item (own or inherited) to `targetIndex` in `resolved.items`,
 * updating `elements`/`ownFields` anchors for own items or `positionOverrides` for inherited items.
 * Returns `null` if the item is locked, missing, or its position did not change.
 */
export function reorderResolvedItem(params: {
  draft: FormContent;
  resolved: ResolvedForm;
  formId: string;
  itemId: string;
  targetIndex: number;
}): ReorderResult | null {
  const { draft, resolved, formId, itemId, targetIndex } = params;
  const oldIndex = resolved.items.findIndex((i) => getItemId(i) === itemId);
  if (oldIndex === -1) return null;

  const activeItem = resolved.items[oldIndex];
  if (activeItem.kind === 'field' && activeItem.field.locked) return null;
  if (activeItem.kind === 'element' && activeItem.locked) return null;

  const newIndex = Math.max(
    0,
    Math.min(resolved.items.length - 1, targetIndex),
  );
  if (newIndex === oldIndex) return null;

  const ids = resolved.items.map(getItemId);
  const reordered = ids.slice();
  reordered.splice(oldIndex, 1);
  reordered.splice(newIndex, 0, itemId);
  const reorderedIndex = new Map(reordered.map((id, idx) => [id, idx]));
  const next = clone(draft);

  if (isOwnCanvasItem(activeItem, formId)) {
    const ownElOrder = reordered.filter((id) =>
      next.elements.some((e) => e.id === id),
    );
    next.elements.sort(
      (a, b) =>
        (reorderedIndex.get(a.id) ?? 0) - (reorderedIndex.get(b.id) ?? 0),
    );
    for (let i = 0; i < ownElOrder.length; i++) {
      const el = next.elements.find((e) => e.id === ownElOrder[i]);
      if (el) {
        el.insertAfter = i === 0 ? START_ANCHOR : ownElOrder[i - 1];
      }
    }

    next.ownFields.sort(
      (a, b) =>
        (reorderedIndex.get(a.key) ?? 0) - (reorderedIndex.get(b.key) ?? 0),
    );
    for (const f of next.ownFields) {
      const posInAll = reorderedIndex.get(f.key) ?? 0;
      f.insertAfter = posInAll <= 0 ? START_ANCHOR : reordered[posInAll - 1];
    }
  } else {
    const prevId = newIndex <= 0 ? START_ANCHOR : reordered[newIndex - 1];
    next.positionOverrides = {
      ...(next.positionOverrides ?? {}),
      [itemId]: prevId,
    };
  }

  return { nextDraft: next, newIndex, activeItem };
}
