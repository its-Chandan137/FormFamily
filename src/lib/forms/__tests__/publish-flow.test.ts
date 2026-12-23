import { describe, expect, it } from 'vitest';
import type { FormContent, FormRecord, FormVersion, OwnField } from '@/types';
import {
  applyConflictMerges,
  findDeletedItemConflicts,
  findPublishKeyConflicts,
  publishFormWithPropagation,
  resolveWithContent,
} from '../index';

function ownField(key: string, partial: Partial<OwnField> = {}): OwnField {
  return {
    key,
    label: partial.label ?? key,
    type: partial.type ?? 'text',
    required: partial.required ?? false,
    hidden: partial.hidden ?? false,
    insertAfter: partial.insertAfter ?? null,
    placeholder: partial.placeholder,
    helpText: partial.helpText,
    options: partial.options,
    validation: partial.validation,
  };
}

function content(
  ownFields: OwnField[],
  partial: Partial<FormContent> = {},
): FormContent {
  return {
    settings: partial.settings ?? {},
    ownFields,
    elements: partial.elements ?? [],
    overrides: partial.overrides ?? {},
    ...(partial.elementOverrides
      ? { elementOverrides: partial.elementOverrides }
      : {}),
    locks: partial.locks ?? [],
  };
}

function version(formId: string, n: number, c: FormContent): FormVersion {
  return {
    id: `v_${formId}_${n}`,
    formId,
    versionNumber: n,
    status: 'published',
    content: JSON.parse(JSON.stringify(c)),
    resolvedSnapshot: null,
    publishedAt: new Date().toISOString(),
  };
}

function form(
  partial: Partial<FormRecord> & Pick<FormRecord, 'id' | 'name' | 'slug'>,
): FormRecord {
  return {
    orgId: 'org1',
    parentFormId: null,
    publishedVersionId: null,
    versions: [],
    draft: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...partial,
  };
}

describe('publish-flow', () => {
  it('publish creates the next version number', () => {
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [
        version(
          'root',
          1,
          content([ownField('a', { insertAfter: '__start__' })]),
        ),
      ],
      publishedVersionId: 'v_root_1',
      draft: content([
        ownField('a', { insertAfter: '__start__' }),
        ownField('b', { insertAfter: 'a' }),
      ]),
    });
    const { updatedForms, publishedVersion } = publishFormWithPropagation(
      [root],
      'root',
    );
    expect(publishedVersion.versionNumber).toBe(2);
    const updated = updatedForms.find((f) => f.id === 'root')!;
    expect(updated.publishedVersionId).toBe(publishedVersion.id);
    expect(updated.versions).toHaveLength(2);
    expect(updated.draft).toBeNull();
  });

  it("descendants' snapshots are recomputed", () => {
    const rootV1 = content([
      ownField('a', { insertAfter: '__start__', label: 'A1' }),
    ]);
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [version('root', 1, rootV1)],
      publishedVersionId: 'v_root_1',
      draft: content([
        ownField('a', { insertAfter: '__start__', label: 'A2' }),
      ]),
    });
    const childC = content([ownField('c', { insertAfter: 'a' })]);
    const child = form({
      id: 'child',
      name: 'Child',
      slug: 'child',
      parentFormId: 'root',
      versions: [version('child', 1, childC)],
      publishedVersionId: 'v_child_1',
    });
    // seed initial snapshot consistent with v1
    child.versions[0].resolvedSnapshot = resolveWithContent(
      [root, child],
      'child',
      childC,
    );

    const before = child.versions[0].resolvedSnapshot!;
    const beforeLabel = before.items.find(
      (i) => i.kind === 'field' && i.field.key === 'a',
    );
    expect(
      beforeLabel && beforeLabel.kind === 'field' && beforeLabel.field.label,
    ).toBe('A1');

    const { updatedForms } = publishFormWithPropagation([root, child], 'root');
    const updatedChild = updatedForms.find((f) => f.id === 'child')!;
    const snap = updatedChild.versions.find(
      (v) => v.id === 'v_child_1',
    )!.resolvedSnapshot!;
    const a = snap.items.find((i) => i.kind === 'field' && i.field.key === 'a');
    expect(a && a.kind === 'field' && a.field.label).toBe('A2');
  });

  it("a conflict merge keeps the child's label as an override and removes the child's own copy", () => {
    const rootV1 = content([ownField('a', { insertAfter: '__start__' })]);
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [version('root', 1, rootV1)],
      publishedVersionId: 'v_root_1',
      draft: content([
        ownField('a', { insertAfter: '__start__' }),
        ownField('github_url', { insertAfter: 'a', label: 'GitHub URL' }),
      ]),
    });
    const child = form({
      id: 'child',
      name: 'Child',
      slug: 'child',
      parentFormId: 'root',
      versions: [
        version('child', 1, content([ownField('c', { insertAfter: 'a' })])),
      ],
      publishedVersionId: 'v_child_1',
      draft: content([
        ownField('c', { insertAfter: 'a' }),
        ownField('github_url', { insertAfter: 'c', label: 'GitHub Profile' }),
      ]),
    });
    const conflicts = findPublishKeyConflicts(
      [root, child],
      'root',
      root.draft!,
    );
    expect(conflicts).toEqual([
      expect.objectContaining({ key: 'github_url', descendantId: 'child' }),
    ]);

    const merged = applyConflictMerges([root, child], root.draft!, conflicts);
    const mergedChild = merged.find((f) => f.id === 'child')!;
    expect(
      mergedChild.draft!.ownFields.find((f) => f.key === 'github_url'),
    ).toBeUndefined();
    expect(mergedChild.draft!.overrides?.github_url?.label).toBe(
      'GitHub Profile',
    );
  });

  it('publishing a leaf form changes no other form', () => {
    const rootC = content([ownField('a', { insertAfter: '__start__' })]);
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [version('root', 1, rootC)],
      publishedVersionId: 'v_root_1',
    });
    const child = form({
      id: 'child',
      name: 'Child',
      slug: 'child',
      parentFormId: 'root',
      versions: [
        version('child', 1, content([ownField('c', { insertAfter: 'a' })])),
      ],
      publishedVersionId: 'v_child_1',
      draft: content([
        ownField('c', { insertAfter: 'a' }),
        ownField('d', { insertAfter: 'c' }),
      ]),
    });
    const rootBefore = JSON.stringify(root);
    const { updatedForms } = publishFormWithPropagation([root, child], 'child');
    const updatedRoot = updatedForms.find((f) => f.id === 'root')!;
    const updatedChild = updatedForms.find((f) => f.id === 'child')!;
    expect(JSON.stringify(updatedRoot)).toBe(rootBefore);
    expect(updatedChild.publishedVersionId).toBe('ver_child_2');
  });

  it('publishing twice with no changes is rejected clearly', () => {
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [
        version(
          'root',
          1,
          content([ownField('a', { insertAfter: '__start__' })]),
        ),
      ],
      publishedVersionId: 'v_root_1',
      draft: null,
    });
    expect(() => publishFormWithPropagation([root], 'root')).toThrow(
      /no unpublished changes/i,
    );
  });

  it('locked fields stay locked after a merge', () => {
    const rootV1 = content([ownField('a', { insertAfter: '__start__' })]);
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [version('root', 1, rootV1)],
      publishedVersionId: 'v_root_1',
      draft: content([
        ownField('a', { insertAfter: '__start__' }),
        ownField('x', { insertAfter: 'a', label: 'X' }),
      ]),
    });
    const childDraft = content(
      [ownField('x', { insertAfter: 'a', label: 'Child X' })],
      { locks: ['other_lock'] },
    );
    const child = form({
      id: 'child',
      name: 'Child',
      slug: 'child',
      parentFormId: 'root',
      versions: [version('child', 1, content([]))],
      publishedVersionId: 'v_child_1',
      draft: childDraft,
    });
    const conflicts = findPublishKeyConflicts(
      [root, child],
      'root',
      root.draft!,
    );
    const merged = applyConflictMerges([root, child], root.draft!, conflicts);
    const mergedChild = merged.find((f) => f.id === 'child')!;
    expect(mergedChild.draft!.locks).toContain('other_lock');
    expect(mergedChild.draft!.overrides?.x?.label).toBe('Child X');

    // and a parent-locked inherited field remains locked in resolved output after publish
    const rootLocked = form({
      id: 'r2',
      name: 'R2',
      slug: 'r2',
      versions: [
        version(
          'r2',
          1,
          content([ownField('a', { insertAfter: '__start__' })]),
        ),
      ],
      publishedVersionId: 'v_r2_1',
      draft: content(
        [
          ownField('a', { insertAfter: '__start__' }),
          ownField('y', { insertAfter: 'a', label: 'Y' }),
        ],
        { locks: ['y'] },
      ),
    });
    const child2 = form({
      id: 'c2',
      name: 'C2',
      slug: 'c2',
      parentFormId: 'r2',
      versions: [version('c2', 1, content([]))],
      publishedVersionId: 'v_c2_1',
      draft: content([]),
    });
    const { updatedForms } = publishFormWithPropagation(
      [rootLocked, child2],
      'r2',
    );
    const c2 = updatedForms.find((f) => f.id === 'c2')!;
    const snap = c2.versions.find((v) => v.id === 'v_c2_1')!.resolvedSnapshot!;
    const y = snap.items.find((i) => i.kind === 'field' && i.field.key === 'y');
    expect(y && y.kind === 'field' && y.field.locked).toBe(true);
  });

  it('deleting a section on parent and propagating removes it from child snapshots', () => {
    const el1 = {
      id: 'sec_1',
      type: 'section' as const,
      insertAfter: '__start__',
      sectionLabel: 'Header',
      props: { html: '<p>Keep</p>' },
    };
    const el2 = {
      id: 'sec_2',
      type: 'section' as const,
      insertAfter: 'sec_1',
      sectionLabel: 'Promo',
      props: { html: '<p>Delete me</p>' },
    };
    const rootV1 = content([], { elements: [el1, el2] });
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [version('root', 1, rootV1)],
      publishedVersionId: 'v_root_1',
      draft: content([], { elements: [el1] }),
    });
    const child = form({
      id: 'child',
      name: 'Child',
      slug: 'child',
      parentFormId: 'root',
      ancestorVersionPins: { root: 'v_root_1' },
      versions: [
        version(
          'child',
          1,
          content([], {
            elementOverrides: { sec_2: { sectionLabel: 'Child Promo' } },
          }),
        ),
      ],
      publishedVersionId: 'v_child_1',
      draft: null,
    });

    const { updatedForms } = publishFormWithPropagation([root, child], 'root', {
      propagateToDescendants: true,
    });
    const updatedChild = updatedForms.find((f) => f.id === 'child')!;
    const snap = updatedChild.versions.find(
      (v) => v.id === 'v_child_1',
    )!.resolvedSnapshot!;
    expect(
      snap.items.some((i) => i.kind === 'element' && i.element.id === 'sec_2'),
    ).toBe(false);
    expect(
      updatedChild.versions.find((v) => v.id === 'v_child_1')!.content
        .elementOverrides?.sec_2,
    ).toBeUndefined();
  });

  it('detects child-deleted sections on parent edit and respects keep_deleted vs restore_and_update', () => {
    const el1 = {
      id: 'sec_1',
      type: 'section' as const,
      insertAfter: '__start__',
      sectionLabel: 'Hero',
      props: { html: '<p>Old Hero</p>' },
    };
    const el1Updated = {
      ...el1,
      props: { html: '<p>Updated Hero</p>' },
    };
    const rootV1 = content([], { elements: [el1] });
    const root = form({
      id: 'root',
      name: 'Root',
      slug: 'root',
      versions: [version('root', 1, rootV1)],
      publishedVersionId: 'v_root_1',
      draft: content([], { elements: [el1Updated] }),
    });
    const child = form({
      id: 'child',
      name: 'Child',
      slug: 'child',
      parentFormId: 'root',
      ancestorVersionPins: { root: 'v_root_1' },
      versions: [
        version(
          'child',
          1,
          content([], {
            elementOverrides: { sec_1: { hidden: true } },
          }),
        ),
      ],
      publishedVersionId: 'v_child_1',
      draft: content([], {
        elementOverrides: { sec_1: { hidden: true } },
      }),
    });

    const conflicts = findDeletedItemConflicts(
      [root, child],
      'root',
      root.draft!,
    );
    expect(conflicts).toEqual([
      expect.objectContaining({
        descendantId: 'child',
        itemId: 'sec_1',
        kind: 'element',
        label: 'Hero',
      }),
    ]);

    // 1. keep_deleted preserves hidden: true
    const keepRes = publishFormWithPropagation([root, child], 'root', {
      propagateToDescendants: true,
      deletedItemResolutions: { child: { sec_1: 'keep_deleted' } },
    });
    const childKept = keepRes.updatedForms.find((f) => f.id === 'child')!;
    const keptSnap = childKept.versions.find(
      (v) => v.id === 'v_child_1',
    )!.resolvedSnapshot!;
    const keptEl = keptSnap.items.find(
      (i) => i.kind === 'element' && i.element.id === 'sec_1',
    );
    expect(keptEl && keptEl.kind === 'element' && keptEl.element.hidden).toBe(
      true,
    );

    // 2. restore_and_update clears hidden: true and applies parent update
    const restoreRes = publishFormWithPropagation([root, child], 'root', {
      propagateToDescendants: true,
      deletedItemResolutions: { child: { sec_1: 'restore_and_update' } },
    });
    const childRestored = restoreRes.updatedForms.find(
      (f) => f.id === 'child',
    )!;
    const restoredSnap = childRestored.versions.find(
      (v) => v.id === 'v_child_1',
    )!.resolvedSnapshot!;
    const restoredEl = restoredSnap.items.find(
      (i) => i.kind === 'element' && i.element.id === 'sec_1',
    );
    expect(
      restoredEl && restoredEl.kind === 'element' && restoredEl.element.hidden,
    ).toBeFalsy();
    expect(
      restoredEl &&
        restoredEl.kind === 'element' &&
        (restoredEl.element.props as Record<string, unknown>).html,
    ).toBe('<p>Updated Hero</p>');
  });
});
