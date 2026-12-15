import type {
  FormContent,
  FormSettings,
  LayoutElement,
  OwnField,
  ResolvedField,
  ResolvedForm,
  ResolvedItem,
} from '@/types';
import { insertAnchoredItems } from './anchors';

type ResolvedNode =
  | { kind: 'field'; id: string; field: ResolvedField }
  | {
      kind: 'element';
      id: string;
      element: LayoutElement;
      origin: 'inherited' | 'own';
      sourceFormId: string;
      locked?: boolean;
      lockedByFormId?: string;
    };

function nodeToItem(node: ResolvedNode): ResolvedItem {
  if (node.kind === 'field') {
    return { kind: 'field', field: node.field };
  }
  return {
    kind: 'element',
    element: node.element,
    origin: node.origin,
    sourceFormId: node.sourceFormId,
    locked: node.locked,
    lockedByFormId: node.lockedByFormId,
  };
}

function applyOverridesAndLocks(
  nodes: ResolvedNode[],
  content: FormContent,
  formId: string,
): void {
  const overrides = content.overrides ?? {};
  const elementOverrides = content.elementOverrides ?? {};
  const locks = new Set(content.locks ?? []);

  for (const node of nodes) {
    if (node.kind === 'element') {
      if (!node.locked) {
        const override = elementOverrides[node.id];
        if (override) {
          node.element = {
            ...node.element,
            ...(override.hidden !== undefined
              ? { hidden: override.hidden }
              : {}),
            ...(override.sectionLabel !== undefined
              ? { sectionLabel: override.sectionLabel }
              : {}),
            props: override.props
              ? { ...(node.element.props ?? {}), ...override.props }
              : { ...(node.element.props ?? {}) },
          };
        }
      }
      if (locks.has(node.id) && !node.locked) {
        node.locked = true;
        node.lockedByFormId = formId;
      } else if (locks.has(node.id) && node.locked && !node.lockedByFormId) {
        node.lockedByFormId = formId;
      }
      continue;
    }

    const field = node.field;

    // Apply overrides only to unlocked fields. Locked fields ignore all
    // overrides (label, placeholder, help text, required, hidden).
    if (!field.locked) {
      const override = overrides[field.key];
      if (override) {
        if (override.label !== undefined) field.label = override.label;
        if (override.placeholder !== undefined)
          field.placeholder = override.placeholder;
        if (override.helpText !== undefined) field.helpText = override.helpText;
        if (override.required !== undefined) field.required = override.required;
        if (override.hidden !== undefined) field.hidden = override.hidden;
        if (override.options !== undefined)
          field.options = [...override.options];
        if (override.defaultValue !== undefined)
          field.defaultValue = override.defaultValue;
        if (override.colSpan !== undefined) field.colSpan = override.colSpan;
        if (override.validation !== undefined)
          field.validation = { ...override.validation };
        if (override.optionLayout !== undefined)
          field.optionLayout = override.optionLayout;
        if (override.visibilityCondition !== undefined) {
          field.visibilityCondition =
            override.visibilityCondition === null
              ? undefined
              : override.visibilityCondition;
        }
      }
    }

    // Accumulate locks down the subtree.
    if (locks.has(field.key) && !field.locked) {
      field.locked = true;
      field.lockedByFormId = formId;
    } else if (locks.has(field.key) && field.locked && !field.lockedByFormId) {
      field.lockedByFormId = formId;
    }
  }
}

function ownFieldToResolved(
  field: OwnField,
  formId: string,
  locked: boolean,
): ResolvedField {
  return {
    key: field.key,
    label: field.label,
    type: field.type,
    placeholder: field.placeholder,
    helpText: field.helpText,
    options: field.options ? [...field.options] : undefined,
    defaultValue: field.defaultValue,
    colSpan: field.colSpan,
    optionLayout: field.optionLayout,
    validation: field.validation ? { ...field.validation } : undefined,
    required: field.required,
    hidden: field.hidden,
    origin: 'own',
    sourceFormId: formId,
    locked,
    lockedByFormId: locked ? formId : undefined,
    visibilityCondition: field.visibilityCondition
      ? { ...field.visibilityCondition }
      : undefined,
    stepId: field.stepId,
  };
}

function buildOwnNodes(content: FormContent, formId: string): ResolvedNode[] {
  const lockSet = new Set(content.locks ?? []);
  const elementNodes: ResolvedNode[] = (content.elements ?? []).map((el) => {
    const locked = lockSet.has(el.id);
    return {
      kind: 'element',
      id: el.id,
      element: { ...el, props: { ...(el.props ?? {}) } },
      origin: 'own' as const,
      sourceFormId: formId,
      locked,
      lockedByFormId: locked ? formId : undefined,
    };
  });

  const fieldNodes: ResolvedNode[] = (content.ownFields ?? []).map((f) => {
    const locked = lockSet.has(f.key);
    return {
      kind: 'field' as const,
      id: f.key,
      field: ownFieldToResolved(f, formId, locked),
    };
  });

  // Elements first, then fields. Within each category, original array order is
  // preserved so items sharing an anchor keep their relative order.
  return [...elementNodes, ...fieldNodes];
}

function getInsertAfterForOwn(
  content: FormContent,
  node: ResolvedNode,
): string | null {
  if (node.kind === 'element') {
    const el = content.elements.find((e) => e.id === node.id);
    return el?.insertAfter ?? null;
  }
  const f = content.ownFields.find((x) => x.key === node.id);
  return f?.insertAfter ?? null;
}

/**
 * Merges form content from root to leaf into a final resolved form for the leaf.
 * - Applies overrides unless the field is locked.
 * - Inserts own items after their anchors (anchor-based ordering).
 * - Accumulates locks down the chain.
 * - Resolves against the published ancestor content provided by the caller.
 */
export function resolveForm(
  chain: FormContent[],
  formIds: string[],
): ResolvedForm {
  if (chain.length === 0) {
    return {
      formId: formIds[formIds.length - 1] ?? '',
      settings: {},
      items: [],
    };
  }

  let nodes: ResolvedNode[] = [];
  let settings: FormSettings = {};

  for (let i = 0; i < chain.length; i++) {
    const content = chain[i];
    const formId = formIds[i] ?? `form-${i}`;

    settings = { ...settings, ...(content.settings ?? {}) };

    if (i > 0) {
      // Descendant levels: apply overrides/locks to inherited (existing) items.
      applyOverridesAndLocks(nodes, content, formId);
    } else {
      // Root: locks apply to its own fields as well.
      applyOverridesAndLocks(nodes, content, formId);
    }

    const positionOverrides = content.positionOverrides ?? {};
    if (i > 0 && Object.keys(positionOverrides).length > 0) {
      const movedIds = new Set(
        Object.keys(positionOverrides).filter((id) => {
          const node = nodes.find((n) => n.id === id);
          if (!node) return false;
          if (node.kind === 'field' && node.field.locked) return false;
          if (node.kind === 'element' && node.locked) return false;
          return true;
        }),
      );
      if (movedIds.size > 0) {
        const base: ResolvedNode[] = [];
        const moved: ResolvedNode[] = [];
        for (const n of nodes) {
          if (movedIds.has(n.id)) moved.push(n);
          else base.push(n);
        }
        nodes = insertAnchoredItems(
          base,
          moved,
          (n) => n.id,
          (n) => positionOverrides[n.id] ?? null,
        );
      }
    }

    const ownNodes = buildOwnNodes(content, formId);
    nodes = insertAnchoredItems(
      nodes,
      ownNodes,
      (n) => n.id,
      (n) => getInsertAfterForOwn(content, n),
    );

    // If root introduced locks, ensure they are marked (applyOverridesAndLocks
    // ran before insertion; handle locks on just-inserted own fields too).
    if (i === 0) {
      applyOverridesAndLocks(nodes, content, formId);
    }
  }

  const leafFormId = formIds[formIds.length - 1] ?? '';

  // Origin is relative to the resolved (leaf) form: items introduced by the
  // leaf are 'own', items introduced by any ancestor are 'inherited'.
  for (const node of nodes) {
    if (node.kind === 'field') {
      node.field.origin =
        node.field.sourceFormId === leafFormId ? 'own' : 'inherited';
    } else {
      node.origin = node.sourceFormId === leafFormId ? 'own' : 'inherited';
    }
  }

  // layout/form width are per-form design, not inherited across the family.
  const leafSettings = chain[chain.length - 1]?.settings;
  settings.layoutColumns = leafSettings?.layoutColumns;
  settings.mobileLayoutColumns = leafSettings?.mobileLayoutColumns;
  settings.formWidth = leafSettings?.formWidth;

  // When a page has an Embedded Form Section (`form_section`), keep all form
  // fields grouped immediately after it (preserving their relative order) so
  // page sections never split form fields on the canvas.
  const formSecNode = nodes.find(
    (n) => n.kind === 'element' && n.element.type === 'form_section',
  );
  if (formSecNode) {
    const fieldNodes = nodes.filter((n) => n.kind === 'field');
    const elementNodes = nodes.filter((n) => n.kind === 'element');
    const secIdx = elementNodes.findIndex((n) => n.id === formSecNode.id);
    nodes = [
      ...elementNodes.slice(0, secIdx + 1),
      ...fieldNodes,
      ...elementNodes.slice(secIdx + 1),
    ];
  }

  return {
    formId: leafFormId,
    settings,
    items: nodes.map(nodeToItem),
    steps: chain[chain.length - 1]?.steps,
  };
}
