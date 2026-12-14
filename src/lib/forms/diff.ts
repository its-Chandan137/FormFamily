import type {
  FormContent,
  LayoutElement,
  OwnField,
  ResolvedField,
  ResolvedForm,
  ResolvedItem,
} from '@/types';

export interface FieldChange {
  key: string;
  before: OwnField;
  after: OwnField;
}

export interface FormContentDiff {
  fieldsAdded: string[];
  fieldsRemoved: string[];
  fieldsChanged: FieldChange[];
}

export type FieldChangeKind =
  | 'added'
  | 'removed'
  | 'relabelled'
  | 'made-required'
  | 'made-optional'
  | 'hidden'
  | 'shown'
  | 'placeholder-changed'
  | 'help-text-changed'
  | 'type-changed'
  | 'options-changed'
  | 'validation-changed'
  | 'moved'
  | 'changed';

export interface DescribedChange {
  key: string;
  kind: FieldChangeKind;
  label?: string;
  before?: string | boolean | null;
  after?: string | boolean | null;
}

function fieldsEqual(a: OwnField, b: OwnField): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Summarises what changed between two form contents by comparing own fields.
 * Reports field keys that were added, removed, or changed.
 */
export function diffFormContent(
  before: FormContent,
  after: FormContent,
): FormContentDiff {
  const beforeMap = new Map(before.ownFields.map((f) => [f.key, f]));
  const afterMap = new Map(after.ownFields.map((f) => [f.key, f]));

  const fieldsAdded: string[] = [];
  const fieldsRemoved: string[] = [];
  const fieldsChanged: FieldChange[] = [];

  for (const [key] of afterMap) {
    if (!beforeMap.has(key)) {
      fieldsAdded.push(key);
    }
  }

  for (const [key, beforeField] of beforeMap) {
    const afterField = afterMap.get(key);
    if (!afterField) {
      fieldsRemoved.push(key);
    } else if (!fieldsEqual(beforeField, afterField)) {
      fieldsChanged.push({ key, before: beforeField, after: afterField });
    }
  }

  return { fieldsAdded, fieldsRemoved, fieldsChanged };
}

export function describeOwnFieldChange(change: FieldChange): DescribedChange[] {
  const out: DescribedChange[] = [];
  const { key, before, after } = change;
  if (before.label !== after.label) {
    out.push({
      key,
      kind: 'relabelled',
      label: after.label,
      before: before.label,
      after: after.label,
    });
  }
  if (before.required !== after.required) {
    out.push({
      key,
      kind: after.required ? 'made-required' : 'made-optional',
      label: after.label,
      before: before.required,
      after: after.required,
    });
  }
  if (before.hidden !== after.hidden) {
    out.push({
      key,
      kind: after.hidden ? 'hidden' : 'shown',
      label: after.label,
      before: before.hidden,
      after: after.hidden,
    });
  }
  if (before.placeholder !== after.placeholder) {
    out.push({
      key,
      kind: 'placeholder-changed',
      label: after.label,
      before: before.placeholder ?? null,
      after: after.placeholder ?? null,
    });
  }
  if (before.helpText !== after.helpText) {
    out.push({
      key,
      kind: 'help-text-changed',
      label: after.label,
      before: before.helpText ?? null,
      after: after.helpText ?? null,
    });
  }
  if (before.type !== after.type) {
    out.push({
      key,
      kind: 'type-changed',
      label: after.label,
      before: before.type,
      after: after.type,
    });
  }
  if (
    JSON.stringify(before.options ?? []) !== JSON.stringify(after.options ?? [])
  ) {
    out.push({ key, kind: 'options-changed', label: after.label });
  }
  if (
    JSON.stringify(before.validation ?? null) !==
    JSON.stringify(after.validation ?? null)
  ) {
    out.push({ key, kind: 'validation-changed', label: after.label });
  }
  if (before.insertAfter !== after.insertAfter) {
    out.push({
      key,
      kind: 'moved',
      label: after.label,
      before: before.insertAfter,
      after: after.insertAfter,
    });
  }
  if (out.length === 0) {
    out.push({ key, kind: 'changed', label: after.label });
  }
  return out;
}

export function describeContentDiff(
  diff: FormContentDiff,
  before: FormContent,
  after: FormContent,
): DescribedChange[] {
  const byKeyAfter = new Map(after.ownFields.map((f) => [f.key, f]));
  const byKeyBefore = new Map(before.ownFields.map((f) => [f.key, f]));
  const changes: DescribedChange[] = [];
  for (const key of diff.fieldsAdded) {
    const f = byKeyAfter.get(key);
    changes.push({ key, kind: 'added', label: f?.label ?? key });
  }
  for (const key of diff.fieldsRemoved) {
    const f = byKeyBefore.get(key);
    changes.push({ key, kind: 'removed', label: f?.label ?? key });
  }
  for (const c of diff.fieldsChanged) {
    changes.push(...describeOwnFieldChange(c));
  }
  return changes;
}

function visibleFieldMap(resolved: ResolvedForm): Map<string, ResolvedField> {
  const map = new Map<string, ResolvedField>();
  for (const item of resolved.items) {
    if (item.kind !== 'field') continue;
    map.set(item.field.key, item.field);
  }
  return map;
}

export interface ResolvedFormDiff {
  fieldsAdded: string[];
  fieldsRemoved: string[];
  fieldsChanged: Array<{
    key: string;
    before: ResolvedField;
    after: ResolvedField;
  }>;
  elementsAdded: string[];
  elementsRemoved: string[];
  elementsChanged: Array<{
    id: string;
    before: LayoutElement;
    after: LayoutElement;
  }>;
  settingsChanged: Array<{
    key: keyof ResolvedForm['settings'];
    before: unknown;
    after: unknown;
  }>;
}

function elementMap(resolved: ResolvedForm): Map<string, LayoutElement> {
  const map = new Map<string, LayoutElement>();
  for (const item of resolved.items) {
    if (item.kind !== 'element') continue;
    map.set(item.element.id, item.element);
  }
  return map;
}

export function diffResolvedForms(
  before: ResolvedForm,
  after: ResolvedForm,
): ResolvedFormDiff {
  const b = visibleFieldMap(before);
  const a = visibleFieldMap(after);
  const fieldsAdded: string[] = [];
  const fieldsRemoved: string[] = [];
  const fieldsChanged: Array<{
    key: string;
    before: ResolvedField;
    after: ResolvedField;
  }> = [];

  for (const [key] of a) if (!b.has(key)) fieldsAdded.push(key);
  for (const [key, beforeField] of b) {
    const afterField = a.get(key);
    if (!afterField) fieldsRemoved.push(key);
    else if (JSON.stringify(beforeField) !== JSON.stringify(afterField))
      fieldsChanged.push({ key, before: beforeField, after: afterField });
  }

  const be = elementMap(before);
  const ae = elementMap(after);
  const elementsAdded: string[] = [];
  const elementsRemoved: string[] = [];
  const elementsChanged: Array<{
    id: string;
    before: LayoutElement;
    after: LayoutElement;
  }> = [];
  for (const [id] of ae) if (!be.has(id)) elementsAdded.push(id);
  for (const [id, beforeEl] of be) {
    const afterEl = ae.get(id);
    if (!afterEl) elementsRemoved.push(id);
    else if (JSON.stringify(beforeEl) !== JSON.stringify(afterEl))
      elementsChanged.push({ id, before: beforeEl, after: afterEl });
  }

  const settingsChanged: Array<{
    key: keyof ResolvedForm['settings'];
    before: unknown;
    after: unknown;
  }> = [];
  const keys = new Set([
    ...Object.keys(before.settings ?? {}),
    ...Object.keys(after.settings ?? {}),
  ]) as Set<keyof ResolvedForm['settings']>;
  for (const key of keys) {
    const bv = (before.settings as Record<string, unknown> | undefined)?.[
      String(key)
    ];
    const av = (after.settings as Record<string, unknown> | undefined)?.[
      String(key)
    ];
    if (JSON.stringify(bv) !== JSON.stringify(av)) {
      settingsChanged.push({ key, before: bv, after: av });
    }
  }

  return {
    fieldsAdded,
    fieldsRemoved,
    fieldsChanged,
    elementsAdded,
    elementsRemoved,
    elementsChanged,
    settingsChanged,
  };
}

export function describeResolvedFieldChange(change: {
  key: string;
  before: ResolvedField;
  after: ResolvedField;
}): DescribedChange[] {
  const { key, before, after } = change;
  const out: DescribedChange[] = [];
  if (before.label !== after.label)
    out.push({
      key,
      kind: 'relabelled',
      label: after.label,
      before: before.label,
      after: after.label,
    });
  if (before.required !== after.required)
    out.push({
      key,
      kind: after.required ? 'made-required' : 'made-optional',
      label: after.label,
      before: before.required,
      after: after.required,
    });
  if (before.hidden !== after.hidden)
    out.push({
      key,
      kind: after.hidden ? 'hidden' : 'shown',
      label: after.label,
      before: before.hidden,
      after: after.hidden,
    });
  if (before.placeholder !== after.placeholder)
    out.push({
      key,
      kind: 'placeholder-changed',
      label: after.label,
      before: before.placeholder ?? null,
      after: after.placeholder ?? null,
    });
  if (before.helpText !== after.helpText)
    out.push({
      key,
      kind: 'help-text-changed',
      label: after.label,
      before: before.helpText ?? null,
      after: after.helpText ?? null,
    });
  if (before.type !== after.type)
    out.push({
      key,
      kind: 'type-changed',
      label: after.label,
      before: before.type,
      after: after.type,
    });
  if (
    JSON.stringify(before.options ?? []) !== JSON.stringify(after.options ?? [])
  )
    out.push({ key, kind: 'options-changed', label: after.label });
  if (
    JSON.stringify(before.validation ?? null) !==
    JSON.stringify(after.validation ?? null)
  )
    out.push({ key, kind: 'validation-changed', label: after.label });
  if (out.length === 0) out.push({ key, kind: 'changed', label: after.label });
  return out;
}

function describeElement(el: LayoutElement | undefined): string {
  if (!el) return 'Element';
  const props = (el.props ?? {}) as Record<string, unknown>;
  if (el.type === 'heading')
    return `Heading: ${String(props.text ?? '')}`.trim();
  if (el.type === 'richtext') return 'Rich text';
  if (el.type === 'section')
    return `Section: ${String(props.title ?? '')}`.trim();
  if (el.type === 'logo') return 'Logo';
  if (el.type === 'divider') return 'Divider';
  return el.type;
}

export function describeResolvedDiff(
  diff: ResolvedFormDiff,
  before: ResolvedForm,
  after: ResolvedForm,
): DescribedChange[] {
  const b = visibleFieldMap(before);
  const a = visibleFieldMap(after);
  const be = elementMap(before);
  const ae = elementMap(after);
  const changes: DescribedChange[] = [];
  for (const key of diff.fieldsAdded)
    changes.push({ key, kind: 'added', label: a.get(key)?.label ?? key });
  for (const key of diff.fieldsRemoved)
    changes.push({ key, kind: 'removed', label: b.get(key)?.label ?? key });
  for (const c of diff.fieldsChanged)
    changes.push(...describeResolvedFieldChange(c));

  for (const id of diff.elementsAdded)
    changes.push({
      key: id,
      kind: 'added',
      label: describeElement(ae.get(id)),
    });
  for (const id of diff.elementsRemoved)
    changes.push({
      key: id,
      kind: 'removed',
      label: describeElement(be.get(id)),
    });
  for (const c of diff.elementsChanged) {
    const label = describeElement(c.after);
    // Try to produce a more specific text for common prop changes
    const beforeText = JSON.stringify(c.before.props ?? {});
    const afterText = JSON.stringify(c.after.props ?? {});
    if (beforeText !== afterText) {
      changes.push({
        key: c.id,
        kind: 'changed',
        label,
        before: beforeText,
        after: afterText,
      });
    } else {
      changes.push({ key: c.id, kind: 'changed', label });
    }
  }

  for (const s of diff.settingsChanged) {
    const labelMap: Record<string, string> = {
      title: 'Form title',
      about: 'Form description',
      companyName: 'Company name',
      logoUrl: 'Logo URL',
      submitLabel: 'Submit button text',
      successMessage: 'Success message',
      formWidth: 'Form width',
      layoutColumns: 'Layout columns',
      mobileLayoutColumns: 'Mobile layout columns',
    };
    changes.push({
      key: String(s.key),
      kind: 'changed',
      label: labelMap[String(s.key)] ?? String(s.key),
      before: (s.before as string | boolean | null | undefined) ?? null,
      after: (s.after as string | boolean | null | undefined) ?? null,
    });
  }
  return changes;
}

// re-exported for convenience in UI; keeps ResolvedItem available for future helpers
export type { ResolvedItem };
