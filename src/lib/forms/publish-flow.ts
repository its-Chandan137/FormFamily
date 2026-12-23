import type {
  DeletedItemResolution,
  Form,
  FormContent,
  FormRecord,
  FormVersion,
  ResolvedForm,
} from '@/types';
import { resolveForm } from './resolve';
import { getAncestors, getDescendants } from './family-tree';
import { getPublishedContent } from './chain';

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v));
}

export function getChainForContent(
  forms: FormRecord[],
  formId: string,
  selfContent: FormContent,
  options?: { allowAncestorDraftFallback?: boolean },
): { chain: FormContent[]; ids: string[] } | null {
  const leaf = forms.find((x) => x.id === formId);
  const ancestorIds = getAncestors(forms as unknown as Form[], formId)
    .slice()
    .reverse(); // root->parent
  const chain: FormContent[] = [];
  const ids: string[] = [];
  for (const id of ancestorIds) {
    const f = forms.find((x) => x.id === id);
    if (!f) return null;
    const pinnedVersionId = leaf?.ancestorVersionPins?.[id];
    const pinned = pinnedVersionId
      ? (f.versions.find((v) => v.id === pinnedVersionId)?.content ?? null)
      : null;
    const published = getPublishedContent(f);
    const draftPropagatedToChild =
      Boolean(options?.allowAncestorDraftFallback) &&
      Boolean(f.draft) &&
      Boolean(f.pendingPropagation?.propagateToDescendants) &&
      ((f.pendingPropagation?.selectedFormIds?.length ?? 0) === 0 ||
        Boolean(f.pendingPropagation?.selectedFormIds?.includes(formId)));
    const c =
      (draftPropagatedToChild ? f.draft : null) ??
      pinned ??
      published ??
      (options?.allowAncestorDraftFallback ? (f.draft ?? null) : null);
    if (!c) return null;
    chain.push(c);
    ids.push(id);
  }
  chain.push(selfContent);
  ids.push(formId);
  return { chain, ids };
}

export function resolveWithContent(
  forms: FormRecord[],
  formId: string,
  content: FormContent,
): ResolvedForm | null {
  const info = getChainForContent(forms, formId, content, {
    allowAncestorDraftFallback: true,
  });
  if (!info) return null;
  return resolveForm(info.chain, info.ids);
}

export interface KeyConflict {
  key: string;
  descendantId: string;
  descendantName: string;
}

export function findPublishKeyConflicts(
  forms: FormRecord[],
  formId: string,
  newContent: FormContent,
): KeyConflict[] {
  const form = forms.find((f) => f.id === formId);
  if (!form) return [];
  const oldPublished = getPublishedContent(form);
  const oldKeys = new Set((oldPublished?.ownFields ?? []).map((f) => f.key));
  const newOwnKeys = (newContent.ownFields ?? []).map((f) => f.key);
  const addedKeys = newOwnKeys.filter((k) => !oldKeys.has(k));
  if (addedKeys.length === 0) return [];

  const descendants = getDescendants(forms as unknown as Form[], formId);
  const conflicts: KeyConflict[] = [];
  for (const dId of descendants) {
    const d = forms.find((f) => f.id === dId);
    if (!d) continue;
    const dContent = d.draft ?? getPublishedContent(d);
    if (!dContent) continue;
    const dOwnKeys = new Set((dContent.ownFields ?? []).map((f) => f.key));
    for (const key of addedKeys) {
      if (dOwnKeys.has(key)) {
        conflicts.push({ key, descendantId: dId, descendantName: d.name });
      }
    }
  }
  return conflicts;
}

export function applyConflictMerges(
  forms: FormRecord[],
  parentNewContent: FormContent,
  conflicts: KeyConflict[],
): FormRecord[] {
  const byId = new Map(forms.map((f) => [f.id, clone(f) as FormRecord]));
  const parentFieldByKey = new Map(
    (parentNewContent.ownFields ?? []).map((f) => [f.key, f]),
  );

  // group by descendant
  const byDesc = new Map<string, string[]>();
  for (const c of conflicts) {
    const arr = byDesc.get(c.descendantId) ?? [];
    arr.push(c.key);
    byDesc.set(c.descendantId, arr);
  }

  for (const [descId, keys] of byDesc.entries()) {
    const desc = byId.get(descId);
    if (!desc) continue;
    const content = clone(desc.draft ?? getPublishedContent(desc));
    if (!content) continue;
    for (const key of keys) {
      const childOwnIdx = (content.ownFields ?? []).findIndex(
        (f) => f.key === key,
      );
      if (childOwnIdx === -1) continue;
      const childOwn = content.ownFields[childOwnIdx];
      const parentOwn = parentFieldByKey.get(key);
      // remove child's own copy
      content.ownFields.splice(childOwnIdx, 1);
      // keep child's custom label as override if different
      if (parentOwn && childOwn.label && childOwn.label !== parentOwn.label) {
        content.overrides = {
          ...(content.overrides ?? {}),
          [key]: { ...(content.overrides?.[key] ?? {}), label: childOwn.label },
        };
      }
      // remove from locks? unlikely
    }
    // update draft if existed else create draft with merged content
    desc.draft = content;
    desc.updatedAt = new Date().toISOString();
    byId.set(descId, desc);
  }
  return Array.from(byId.values());
}

function changedOwnFieldKeys(
  before: FormContent | null,
  after: FormContent,
): Set<string> {
  const b = new Map((before?.ownFields ?? []).map((f) => [f.key, f]));
  const a = new Map((after.ownFields ?? []).map((f) => [f.key, f]));
  const changed = new Set<string>();
  for (const [key, af] of a.entries()) {
    const bf = b.get(key);
    if (!bf) continue; // added handled elsewhere
    if (JSON.stringify(bf) !== JSON.stringify(af)) changed.add(key);
  }
  // removed fields also count as parent change; child override should not resurrect them
  for (const [key] of b.entries()) {
    if (!a.has(key)) changed.add(key);
  }
  return changed;
}

function changedElementIds(
  before: FormContent | null,
  after: FormContent,
): Set<string> {
  const b = new Map((before?.elements ?? []).map((e) => [e.id, e]));
  const a = new Map((after.elements ?? []).map((e) => [e.id, e]));
  const changed = new Set<string>();
  for (const [id, ae] of a.entries()) {
    const be = b.get(id);
    if (!be) continue;
    if (JSON.stringify(be) !== JSON.stringify(ae)) changed.add(id);
  }
  for (const [id] of b.entries()) {
    if (!a.has(id)) changed.add(id);
  }
  return changed;
}

function changedSettingKeys(
  before: FormContent | null,
  after: FormContent,
): Set<string> {
  const bs = (before?.settings ?? {}) as Record<string, unknown>;
  const as = (after.settings ?? {}) as Record<string, unknown>;
  const keys = new Set([...Object.keys(bs), ...Object.keys(as)]);
  const changed = new Set<string>();
  for (const k of keys) {
    if (JSON.stringify(bs[k]) !== JSON.stringify(as[k])) changed.add(k);
  }
  return changed;
}

export interface DeletedItemConflict {
  descendantId: string;
  descendantName: string;
  itemId: string;
  kind: 'element' | 'field';
  label: string;
  childAction?: 'deleted' | 'edited';
  parentAction?: 'edited' | 'deleted';
}

function hasSubstantiveFieldOverride(
  ov: Record<string, unknown> | undefined,
): boolean {
  if (!ov) return false;
  return Object.entries(ov).some(
    ([, v]) => v !== undefined && v !== null && v !== false,
  );
}

function hasSubstantiveElementOverride(
  ov: Record<string, unknown> | undefined,
): boolean {
  if (!ov) return false;
  if (ov.hidden === true) return true;
  if (typeof ov.sectionLabel === 'string' && ov.sectionLabel.trim())
    return true;
  if (
    ov.props &&
    typeof ov.props === 'object' &&
    Object.keys(ov.props as Record<string, unknown>).length > 0
  ) {
    return true;
  }
  return false;
}

/**
 * Finds sections/elements or fields that were modified OR deleted in the parent's
 * `newContent` (compared to its last published version) while having been
 * deleted (`hidden: true`) or edited (overridden) in a descendant.
 */
export function findDeletedItemConflicts(
  forms: FormRecord[],
  formId: string,
  newContent: FormContent,
): DeletedItemConflict[] {
  const form = forms.find((f) => f.id === formId);
  if (!form) return [];
  const oldPublished = getPublishedContent(form);
  if (!oldPublished) return [];

  const oldFields = new Map(
    (oldPublished.ownFields ?? []).map((f) => [f.key, f]),
  );
  const newFields = new Map(
    (newContent.ownFields ?? []).map((f) => [f.key, f]),
  );
  const changedFieldEntries: Array<{
    key: string;
    label: string;
    parentAction: 'edited' | 'deleted';
  }> = [];
  for (const [key, prev] of oldFields.entries()) {
    const curr = newFields.get(key);
    if (!curr) {
      changedFieldEntries.push({
        key,
        label: prev.label || key,
        parentAction: 'deleted',
      });
    } else if (JSON.stringify(prev) !== JSON.stringify(curr)) {
      changedFieldEntries.push({
        key,
        label: curr.label || key,
        parentAction: 'edited',
      });
    }
  }

  const oldElements = new Map(
    (oldPublished.elements ?? []).map((e) => [e.id, e]),
  );
  const newElements = new Map(
    (newContent.elements ?? []).map((e) => [e.id, e]),
  );
  const changedElementEntries: Array<{
    id: string;
    label: string;
    parentAction: 'edited' | 'deleted';
  }> = [];
  for (const [id, prev] of oldElements.entries()) {
    const curr = newElements.get(id);
    if (!curr) {
      changedElementEntries.push({
        id,
        label: prev.sectionLabel?.trim() || prev.type,
        parentAction: 'deleted',
      });
    } else if (JSON.stringify(prev) !== JSON.stringify(curr)) {
      changedElementEntries.push({
        id,
        label: curr.sectionLabel?.trim() || curr.type,
        parentAction: 'edited',
      });
    }
  }

  if (changedFieldEntries.length === 0 && changedElementEntries.length === 0) {
    return [];
  }

  const descendants = getDescendants(forms as unknown as Form[], formId);
  const conflicts: DeletedItemConflict[] = [];
  for (const dId of descendants) {
    const d = forms.find((f) => f.id === dId);
    if (!d) continue;
    const dContent = d.draft ?? getPublishedContent(d);
    if (!dContent) continue;

    for (const el of changedElementEntries) {
      const ov = dContent.elementOverrides?.[el.id] as
        Record<string, unknown> | undefined;
      if (hasSubstantiveElementOverride(ov)) {
        const isDeleted = ov?.hidden === true;
        conflicts.push({
          descendantId: dId,
          descendantName: d.name,
          itemId: el.id,
          kind: 'element',
          label: el.label,
          childAction: isDeleted ? 'deleted' : 'edited',
          parentAction: el.parentAction,
        });
      }
    }

    for (const f of changedFieldEntries) {
      const ov = dContent.overrides?.[f.key] as
        Record<string, unknown> | undefined;
      if (hasSubstantiveFieldOverride(ov)) {
        const isDeleted = ov?.hidden === true;
        conflicts.push({
          descendantId: dId,
          descendantName: d.name,
          itemId: f.key,
          kind: 'field',
          label: f.label,
          childAction: isDeleted ? 'deleted' : 'edited',
          parentAction: f.parentAction,
        });
      }
    }
  }
  return conflicts;
}

export function applyParentChangesToDescendantContent(
  content: FormContent,
  changes: {
    fieldKeys: Set<string>;
    elementIds: Set<string>;
    settingKeys: Set<string>;
  },
  deletedResolutions?: Record<string, DeletedItemResolution>,
): FormContent {
  const next = clone(content);

  if (next.overrides) {
    for (const key of changes.fieldKeys) {
      if (key in next.overrides) {
        const ov = next.overrides[key];
        const isDeletedInChild = ov?.hidden === true;
        const hasEditInChild = hasSubstantiveFieldOverride(
          ov as Record<string, unknown> | undefined,
        );
        const resolution = deletedResolutions?.[key];
        if (
          isDeletedInChild &&
          (resolution ?? 'keep_deleted') === 'keep_deleted'
        ) {
          next.overrides[key] = { hidden: true };
        } else if (hasEditInChild && resolution === 'keep_deleted') {
          // Preserve child's own edit override
          next.overrides[key] = ov;
        } else {
          delete next.overrides[key];
        }
      }
    }
  }

  if (next.elementOverrides) {
    for (const id of changes.elementIds) {
      if (id in next.elementOverrides) {
        const ov = next.elementOverrides[id];
        const isDeletedInChild = ov?.hidden === true;
        const hasEditInChild = hasSubstantiveElementOverride(
          ov as Record<string, unknown> | undefined,
        );
        const resolution = deletedResolutions?.[id];
        if (
          isDeletedInChild &&
          (resolution ?? 'keep_deleted') === 'keep_deleted'
        ) {
          next.elementOverrides[id] = { hidden: true };
        } else if (hasEditInChild && resolution === 'keep_deleted') {
          // Preserve child's own edit override
          next.elementOverrides[id] = ov;
        } else {
          delete next.elementOverrides[id];
        }
      }
    }
  }

  // For settings: child settings are merged over parent (child wins). If parent
  // changed a setting and user explicitly chose to apply to this child, remove
  // the child's explicit setting so the parent's new value is inherited.
  if (next.settings) {
    const s = { ...(next.settings as Record<string, unknown>) };
    let touched = false;
    for (const k of changes.settingKeys) {
      if (k in s) {
        delete s[k];
        touched = true;
      }
    }
    if (touched) next.settings = s as unknown as FormContent['settings'];
  }

  // Position overrides are layout decisions by child; keep them.
  return next;
}

export interface PublishPropagationOptions {
  /** When true, update descendant ancestorVersionPins for this form to the newly
   * published version so existing inheriting forms resolve against the new content.
   * When false (default), existing descendants keep their current pins. */
  propagateToDescendants?: boolean;
  /** When provided, propagate only to these descendant form IDs. */
  propagateToDescendantIds?: string[];
  /** Per-descendant resolution for parent-modified items that were deleted/hidden in that child. */
  deletedItemResolutions?: Record<
    string,
    Record<string, DeletedItemResolution>
  >;
}

export function computeParentChangeSet(
  before: FormContent | null,
  after: FormContent,
): {
  fieldKeys: Set<string>;
  elementIds: Set<string>;
  settingKeys: Set<string>;
} {
  return {
    fieldKeys: changedOwnFieldKeys(before, after),
    elementIds: changedElementIds(before, after),
    settingKeys: changedSettingKeys(before, after),
  };
}

export function publishFormWithPropagation(
  forms: FormRecord[],
  formId: string,
  options?: PublishPropagationOptions,
): { updatedForms: FormRecord[]; publishedVersion: FormVersion } {
  const byId = new Map(forms.map((f) => [f.id, clone(f) as FormRecord]));
  const form = byId.get(formId);
  if (!form) throw new Error('Form not found');
  const content = form.draft;
  if (!content) throw new Error('No unpublished changes to publish');

  const oldPublished = getPublishedContent(form);
  const parentChanges = computeParentChangeSet(oldPublished, content);

  // publish this form
  const versionNumber = (form.versions.at(-1)?.versionNumber ?? 0) + 1;
  const chainInfo = getChainForContent(
    Array.from(byId.values()),
    formId,
    content,
  );
  if (!chainInfo) throw new Error('Cannot resolve form chain');
  const resolvedSnapshot = resolveForm(chainInfo.chain, chainInfo.ids);
  const version: FormVersion = {
    id: `ver_${formId}_${versionNumber}`,
    formId,
    versionNumber,
    status: 'published',
    content: clone(content),
    resolvedSnapshot: clone(resolvedSnapshot),
    publishedAt: new Date().toISOString(),
  };
  form.versions = [...form.versions, version];
  form.publishedVersionId = version.id;
  form.draft = null;
  form.pendingPropagation = null;
  form.updatedAt = new Date().toISOString();
  byId.set(formId, form);

  // recompute snapshots for all descendants (based on published versions chain)
  const descendants = getDescendants(
    Array.from(byId.values()) as unknown as Form[],
    formId,
  );
  for (const dId of descendants) {
    const d = byId.get(dId);
    if (!d) continue;
    const shouldPropagate = options?.propagateToDescendantIds
      ? options.propagateToDescendantIds.includes(dId)
      : !!options?.propagateToDescendants;
    if (shouldPropagate) {
      d.ancestorVersionPins = {
        ...(d.ancestorVersionPins ?? {}),
        [formId]: version.id,
      };

      // Apply the parent's changed items to this selected descendant by clearing
      // child overrides that mask those specific parent changes (respecting
      // keep_deleted choices for items deleted in the child).
      const descDeletedResolutions = options?.deletedItemResolutions?.[dId];
      if (d.draft) {
        d.draft = applyParentChangesToDescendantContent(
          d.draft,
          parentChanges,
          descDeletedResolutions,
        );
      }
      if (d.publishedVersionId) {
        const pub = d.versions.find((v) => v.id === d.publishedVersionId);
        if (pub) {
          pub.content = applyParentChangesToDescendantContent(
            pub.content,
            parentChanges,
            descDeletedResolutions,
          );
        }
      } else if (!d.draft) {
        // no published version / no draft - nothing to update
      }

      d.updatedAt = new Date().toISOString();
      byId.set(dId, d);
    }
    if (!d.publishedVersionId) continue; // no published version to update snapshot for? skip
    const pub = d.versions.find((v) => v.id === d.publishedVersionId);
    if (!pub) continue;
    const dChain = getChainForContent(
      Array.from(byId.values()),
      dId,
      pub.content,
    );
    if (!dChain) continue;
    const dResolved = resolveForm(dChain.chain, dChain.ids);
    pub.resolvedSnapshot = clone(dResolved);
  }

  return { updatedForms: Array.from(byId.values()), publishedVersion: version };
}
