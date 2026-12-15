'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { nanoid } from 'nanoid';
import { toast } from 'sonner';
import { ArrowLeft, Eye, History, MoreHorizontal, Save } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { upsertForm } from '@/store/slices/formsSlice';
import { bootstrapApp } from '@/store/bootstrap';
import {
  applyDraftEdit,
  clearBuilderForFormSwitch,
  initBuilder,
  redo,
  resetHistoryTo,
  setAutosaveStatus,
  setPreviewMode,
  setSelectedItem,
  undo,
} from '@/store/slices/builderSlice';
import { formsRepository } from '@/services';
import { ErrorState } from '@/components/shared/ScreenStates';
import {
  applyConflictMerges,
  computeImpact,
  describeResolvedDiff,
  diffResolvedForms,
  findPublishKeyConflicts,
  getDraftResolutionChain,
  getFormStatus,
  getPublishedContent,
  publishFormWithPropagation,
  resolveForm,
  resolveWithContent,
  START_ANCHOR,
  type DescribedChange,
} from '@/lib/forms';
import type {
  ElementType,
  FieldType,
  FormContent,
  FormRecord,
  LayoutElement,
  OwnField,
  ResolvedItem,
} from '@/types';
import {
  getDefaultElementProps,
  isPageSectionType,
  SECTION_REGISTRY,
} from '@/lib/builder/sections';
import { AutosaveIndicator } from './AutosaveIndicator';
import { BuilderCanvas } from './BuilderCanvas';
import { BuilderPalette, type PaletteItemDef } from './BuilderPalette';
import { BuilderPropertiesPanel } from './BuilderPropertiesPanel';
import { VersionHistoryDrawer } from './VersionHistoryDrawer';
import {
  ImpactPreviewDialog,
  type ImpactFormChange,
} from '@/components/family/ImpactPreviewDialog';
import {
  KeyConflictDialog,
  type KeyConflictDetail,
} from '@/components/family/KeyConflictDialog';
import { CreateChildDialog } from '@/components/family/CreateChildDialog';
import { DetachDialog } from '@/components/family/DetachDialog';
import { DeleteFormDialog } from '@/components/family/DeleteFormDialog';
import {
  clone,
  ensureDraft,
  getItemId,
  insertAfterForIndex,
  reorderResolvedItem,
  resolvedItemLabel,
} from '@/lib/builder/helpers';

const PALETTE_ITEMS: PaletteItemDef[] = [
  // Generic fields (main)
  { kind: 'field', type: 'text', label: 'Text' },
  { kind: 'field', type: 'textarea', label: 'Long text' },
  { kind: 'field', type: 'email', label: 'Email' },
  { kind: 'field', type: 'phone', label: 'Phone' },
  { kind: 'field', type: 'number', label: 'Number' },
  { kind: 'field', type: 'currency', label: 'Currency' },
  { kind: 'field', type: 'date', label: 'Date' },
  { kind: 'field', type: 'time', label: 'Time' },
  { kind: 'field', type: 'datetime', label: 'Date & time' },
  { kind: 'field', type: 'daterange', label: 'Date range' },
  { kind: 'field', type: 'select', label: 'Dropdown' },
  { kind: 'field', type: 'multiselect', label: 'Multi-select dropdown' },
  { kind: 'field', type: 'radio', label: 'Radio buttons' },
  { kind: 'field', type: 'checkbox', label: 'Checkbox' },
  { kind: 'field', type: 'checkbox_group', label: 'Checkbox group' },
  { kind: 'field', type: 'toggle', label: 'Toggle / Switch' },
  { kind: 'field', type: 'rating', label: 'Rating' },
  { kind: 'field', type: 'slider', label: 'Slider' },
  { kind: 'field', type: 'likert', label: 'Likert scale' },
  { kind: 'field', type: 'file', label: 'File upload' },
  { kind: 'field', type: 'file_multiple', label: 'Multiple file upload' },
  { kind: 'field', type: 'signature', label: 'Signature' },
  { kind: 'field', type: 'address_group', label: 'Address group' },
  { kind: 'field', type: 'name_group', label: 'Name group' },
  { kind: 'field', type: 'repeater', label: 'Repeater group' },
  { kind: 'field', type: 'hidden', label: 'Hidden field' },

  // Preset fields
  {
    kind: 'field',
    key: 'first_name',
    type: 'text',
    label: 'First Name',
    preset: true,
  },
  {
    kind: 'field',
    key: 'last_name',
    type: 'text',
    label: 'Last Name',
    preset: true,
  },
  {
    kind: 'field',
    key: 'email',
    type: 'email',
    label: 'Email (preset)',
    preset: true,
  },
  {
    kind: 'field',
    key: 'phone',
    type: 'phone',
    label: 'Phone (preset)',
    preset: true,
  },
  { kind: 'field', key: 'resume', type: 'file', label: 'Resume', preset: true },
  {
    kind: 'field',
    key: 'current_company',
    type: 'text',
    label: 'Current Company',
    preset: true,
  },
  {
    kind: 'field',
    key: 'experience',
    type: 'number',
    label: 'Experience',
    preset: true,
  },
  {
    kind: 'field',
    key: 'current_ctc',
    type: 'currency',
    label: 'Current CTC',
    preset: true,
  },
  {
    kind: 'field',
    key: 'expected_ctc',
    type: 'currency',
    label: 'Expected CTC',
    preset: true,
  },
  {
    kind: 'field',
    key: 'notice_period',
    type: 'select',
    label: 'Notice Period',
    preset: true,
  },
  {
    kind: 'field',
    key: 'current_location',
    type: 'text',
    label: 'Current Location',
    preset: true,
  },
  {
    kind: 'field',
    key: 'portfolio_url',
    type: 'text',
    label: 'Portfolio URL',
    preset: true,
  },
  {
    kind: 'field',
    key: 'github_url',
    type: 'text',
    label: 'GitHub URL',
    preset: true,
  },
  {
    kind: 'field',
    key: 'data_consent',
    type: 'checkbox',
    label: 'Data Consent',
    preset: true,
  },
  {
    kind: 'field',
    key: 'tech_stack',
    type: 'select',
    label: 'Tech Stack',
    preset: true,
  },
  {
    kind: 'field',
    key: 'cloud_platforms',
    type: 'select',
    label: 'Cloud Platforms',
    preset: true,
  },
  {
    kind: 'field',
    key: 'oncall_comfort',
    type: 'radio',
    label: 'On-call Comfort',
    preset: true,
  },
  {
    kind: 'field',
    key: 'testing_tools',
    type: 'select',
    label: 'Testing Tools',
    preset: true,
  },

  // Page Sections
  {
    kind: 'element',
    type: 'page_header',
    label: SECTION_REGISTRY.page_header.label,
  },
  {
    kind: 'element',
    type: 'hero_banner',
    label: SECTION_REGISTRY.hero_banner.label,
  },
  {
    kind: 'element',
    type: 'sticky_nav',
    label: SECTION_REGISTRY.sticky_nav.label,
  },
  {
    kind: 'element',
    type: 'banner_cta',
    label: SECTION_REGISTRY.banner_cta.label,
  },
  {
    kind: 'element',
    type: 'split_feature',
    label: SECTION_REGISTRY.split_feature.label,
  },
  {
    kind: 'element',
    type: 'testimonial',
    label: SECTION_REGISTRY.testimonial.label,
  },
  {
    kind: 'element',
    type: 'icon_pillars',
    label: SECTION_REGISTRY.icon_pillars.label,
  },
  {
    kind: 'element',
    type: 'stats_grid',
    label: SECTION_REGISTRY.stats_grid.label,
  },
  {
    kind: 'element',
    type: 'logo_strip',
    label: SECTION_REGISTRY.logo_strip.label,
  },
  {
    kind: 'element',
    type: 'content_columns',
    label: SECTION_REGISTRY.content_columns.label,
  },
  {
    kind: 'element',
    type: 'accordion',
    label: SECTION_REGISTRY.accordion.label,
  },
  {
    kind: 'element',
    type: 'form_section',
    label: SECTION_REGISTRY.form_section.label,
  },
  {
    kind: 'element',
    type: 'trust_donate',
    label: SECTION_REGISTRY.trust_donate.label,
  },
  {
    kind: 'element',
    type: 'site_footer',
    label: SECTION_REGISTRY.site_footer.label,
  },

  // Basic Elements
  { kind: 'element', type: 'logo', label: 'Logo' },
  { kind: 'element', type: 'heading', label: 'Heading' },
  { kind: 'element', type: 'richtext', label: 'Rich text' },
  { kind: 'element', type: 'divider', label: 'Divider' },
  { kind: 'element', type: 'section', label: 'Section' },
];

function slotIndexFromOverId(
  overId: string | null,
  itemsCount: number,
): number | null {
  if (!overId) return null;
  if (overId === 'slot:empty') return 0;
  if (overId.startsWith('slot:')) {
    const n = Number(overId.slice('slot:'.length));
    if (Number.isFinite(n)) return Math.max(0, Math.min(itemsCount, n));
  }
  return null;
}

export function BuilderEditor({ formId }: { formId: string }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const forms = useAppSelector((s) => s.forms.items) as FormRecord[];
  const fieldsLib = useAppSelector((s) => s.fields.items);
  const builder = useAppSelector((s) => s.builder);
  const uiInitialized = useAppSelector((s) => s.ui.initialized);
  const uiError = useAppSelector((s) => s.ui.error);
  const form = forms.find((f) => f.id === formId) ?? null;
  const draft = builder.initializedFormId === formId ? builder.present : null;
  const hasUnsavedChanges = useMemo(() => {
    if (!form || !draft) return false;
    return JSON.stringify(draft) !== JSON.stringify(ensureDraft(form));
  }, [form, draft]);
  const hasDraftToPublish = hasUnsavedChanges || !!form?.draft;
  const familyRoot = useMemo(() => {
    if (!form) return null;
    const byId = new Map(forms.map((f) => [f.id, f]));
    let cur: FormRecord | undefined = form;
    const seen = new Set<string>();
    while (
      cur?.parentFormId &&
      byId.has(cur.parentFormId) &&
      !seen.has(cur.id)
    ) {
      seen.add(cur.id);
      cur = byId.get(cur.parentFormId);
    }
    return cur ?? form;
  }, [form, forms]);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [announce, setAnnounce] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showImpact, setShowImpact] = useState(false);
  const [showDraftImpact, setShowDraftImpact] = useState(false);
  const [draftImpactAction, setDraftImpactAction] = useState<
    'save' | 'publish'
  >('save');
  const [showConflict, setShowConflict] = useState(false);
  const [impactItems, setImpactItems] = useState<ImpactFormChange[]>([]);
  const [draftImpactItems, setDraftImpactItems] = useState<ImpactFormChange[]>(
    [],
  );
  const [conflicts, setConflicts] = useState<any[]>([]);
  const [pendingContent, setPendingContent] = useState<FormContent | null>(
    null,
  );
  const [propagateToDescendants, setPropagateToDescendants] = useState(false);
  const [selectedPropagateIds, setSelectedPropagateIds] = useState<string[]>(
    [],
  );
  const [createChildOpen, setCreateChildOpen] = useState(false);
  const [detachOpen, setDetachOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [canvasTab, setCanvasTab] = useState<
    'build' | 'settings' | 'integrations' | 'prompt-help'
  >('build');
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [propertiesSheetOpen, setPropertiesSheetOpen] = useState(false);

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedJson = useRef<string>('');

  // init/clear on form switch
  useEffect(() => {
    if (!form) return;
    if (builder.initializedFormId !== form.id) {
      dispatch(clearBuilderForFormSwitch());
      dispatch(
        initBuilder({
          formId: form.id,
          draft: ensureDraft(form),
          resetHistory: true,
        }),
      );
      lastSavedJson.current = JSON.stringify(ensureDraft(form));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync local UI state on form switch
      setPropagateToDescendants(
        !!form.pendingPropagation?.propagateToDescendants,
      );
      setSelectedPropagateIds(form.pendingPropagation?.selectedFormIds ?? []);
    }
  }, [form?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clear builder state on unmount so returning from Quick Edit / other screens
  // reloads the latest draft from the store instead of showing stale state.
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      dispatch(clearBuilderForFormSwitch());
    };
  }, [dispatch]);

  // Autosave removed: drafts are saved manually via "Save Draft".

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const collisionDetection: typeof pointerWithin = useCallback((args) => {
    const activeId = String(args.active.id);
    if (activeId.startsWith('palette:')) {
      const pointer = pointerWithin(args);
      if (pointer.length > 0) {
        const slots = pointer.filter((c) => String(c.id).startsWith('slot:'));
        if (slots.length > 0) return slots;
        return pointer;
      }
      return closestCenter(args);
    }
    const pointer = pointerWithin(args);
    const pointerItems = pointer.filter(
      (c) => !String(c.id).startsWith('slot:'),
    );
    if (pointerItems.length > 0) return pointerItems;
    const center = closestCenter(args);
    const centerItems = center.filter((c) => !String(c.id).startsWith('slot:'));
    return centerItems.length > 0 ? centerItems : center;
  }, []);

  const resolved = useMemo(() => {
    if (!form || !draft) return null;
    try {
      return resolveWithContent(
        forms as any,
        form.id,
        draft,
      ) as any as ReturnType<typeof resolveForm>;
    } catch {
      return null;
    }
  }, [forms, form, draft]);

  const existingFieldKeys = useMemo(() => {
    const set = new Set<string>();
    for (const item of resolved?.items ?? [])
      if (item.kind === 'field') set.add(item.field.key);
    return set;
  }, [resolved]);

  const applyEdit = useCallback(
    (next: FormContent, coalesceKey?: string) => {
      dispatch(applyDraftEdit({ draft: next, coalesceKey }));
    },
    [dispatch],
  );

  const selectItem = (id: string | null) => dispatch(setSelectedItem(id));

  const computeDraftImpactItems = (
    content: FormContent,
    sourceForm: FormRecord,
    allForms: FormRecord[],
  ): ImpactFormChange[] => {
    const descendants = computeImpact(
      allForms as any,
      sourceForm.id,
    ).affectedFormIds;

    const oldPublished = getPublishedContent(sourceForm as any);
    const changedFieldKeys = new Set<string>();
    const changedElementIds = new Set<string>();
    const changedSettingKeys = new Set<string>();
    const beforeFields = new Map(
      (oldPublished?.ownFields ?? []).map((f: any) => [f.key, f]),
    );
    const afterFields = new Map(
      (content.ownFields ?? []).map((f: any) => [f.key, f]),
    );
    for (const [k, av] of afterFields.entries()) {
      const bv = beforeFields.get(k);
      if (bv && JSON.stringify(bv) !== JSON.stringify(av))
        changedFieldKeys.add(k);
    }
    for (const [k] of beforeFields.entries())
      if (!afterFields.has(k)) changedFieldKeys.add(k);
    const beforeEls = new Map(
      (oldPublished?.elements ?? []).map((e: any) => [e.id, e]),
    );
    const afterEls = new Map(
      (content.elements ?? []).map((e: any) => [e.id, e]),
    );
    for (const [k, av] of afterEls.entries()) {
      const bv = beforeEls.get(k);
      if (bv && JSON.stringify(bv) !== JSON.stringify(av))
        changedElementIds.add(k);
    }
    for (const [k] of beforeEls.entries())
      if (!afterEls.has(k)) changedElementIds.add(k);
    const bs = (oldPublished?.settings ?? {}) as Record<string, unknown>;
    const as = (content.settings ?? {}) as Record<string, unknown>;
    for (const k of new Set([...Object.keys(bs), ...Object.keys(as)])) {
      if (JSON.stringify(bs[k]) !== JSON.stringify(as[k]))
        changedSettingKeys.add(k);
    }

    const applyParentChanges = (fc: FormContent): FormContent => {
      const next = clone(fc);
      if (next.overrides) {
        for (const key of changedFieldKeys) delete (next.overrides as any)[key];
      }
      if (next.elementOverrides) {
        for (const id of changedElementIds)
          delete (next.elementOverrides as any)[id];
      }
      if (next.settings) {
        const s = { ...(next.settings as Record<string, unknown>) };
        let touched = false;
        for (const k of changedSettingKeys) {
          if (k in s) {
            delete (s as any)[k];
            touched = true;
          }
        }
        if (touched) next.settings = s as any;
      }
      return next;
    };

    return descendants.map((id) => {
      const f = allForms.find((x) => x.id === id)!;
      let changes: DescribedChange[] = [];
      try {
        const simParent = {
          ...sourceForm,
          draft: null,
          versions: [
            ...sourceForm.versions,
            {
              id: '__pending__',
              formId: sourceForm.id,
              versionNumber: 9999,
              status: 'published' as const,
              content: clone(content),
              resolvedSnapshot: null,
              publishedAt: new Date().toISOString(),
            },
          ],
          publishedVersionId: '__pending__',
        } as FormRecord;
        // Simulate propagation so preview shows what would change if applied.
        const simForms = allForms.map((x) => {
          if (x.id === sourceForm.id) return simParent;
          if (descendants.includes(x.id)) {
            return {
              ...x,
              ancestorVersionPins: {
                ...(x.ancestorVersionPins ?? {}),
                [sourceForm.id]: '__pending__',
              },
              draft: x.draft ? applyParentChanges(x.draft as any) : x.draft,
              versions: x.versions.map((v: any) =>
                v.id === x.publishedVersionId
                  ? { ...v, content: applyParentChanges(v.content) }
                  : v,
              ),
            } as FormRecord;
          }
          return x;
        });
        const beforeChain = getDraftResolutionChain(allForms as any, id, {
          allowAncestorDraftFallback: true,
        });
        const dSim = simForms.find((x) => x.id === id)!;
        const dContent = dSim.draft ?? getPublishedContent(dSim as any);
        if (beforeChain && dContent) {
          const before = resolveForm(beforeChain.chain, beforeChain.ids);
          const after = resolveWithContent(
            simForms as any,
            id,
            dContent as any,
          );
          if (after) {
            const diff = diffResolvedForms(before as any, after as any);
            changes = describeResolvedDiff(diff, before as any, after as any);
          }
        }
      } catch {
        changes = [];
      }
      return { formId: id, formName: f?.name ?? id, changes };
    });
  };

  const doRetrySave = async () => {
    if (!form || !draft) return;
    const items = computeDraftImpactItems(draft, form, forms);
    setDraftImpactItems(items);
    setPropagateToDescendants(false);
    setSelectedPropagateIds(items.map((i) => i.formId));
    setDraftImpactAction('save');
    setShowDraftImpact(true);
  };

  const confirmSaveDraft = async () => {
    if (!form || !draft) return;
    dispatch(setAutosaveStatus({ status: 'saving' }));
    try {
      const pendingPropagation = {
        propagateToDescendants,
        selectedFormIds: propagateToDescendants ? selectedPropagateIds : [],
      };
      const updated = await formsRepository.updateDraft(
        form.id,
        draft,
        pendingPropagation,
      );
      dispatch(upsertForm(updated as any));
      lastSavedJson.current = JSON.stringify(draft);
      dispatch(
        setAutosaveStatus({
          status: 'saved',
          savedAt: new Date().toISOString(),
        }),
      );
      setShowDraftImpact(false);
      if (draftImpactAction === 'publish') {
        await startPublish({ skipSave: true, savedForm: updated as any });
        return;
      }
      toast.success(
        propagateToDescendants
          ? 'Draft saved (will apply to selected inheriting forms on publish)'
          : 'Draft saved',
      );
    } catch (e: any) {
      dispatch(
        setAutosaveStatus({
          status: 'error',
          error: e?.message || 'Failed to save draft',
        }),
      );
      toast.error('Failed to save draft');
    }
  };

  const revertDraft = () => {
    if (!form) return;
    const savedDraft = ensureDraft(form);
    dispatch(resetHistoryTo(savedDraft));
    lastSavedJson.current = JSON.stringify(savedDraft);
    dispatch(setAutosaveStatus({ status: 'idle', error: null, savedAt: null }));
    toast.success('Changes reverted');
  };

  const triggerDebugSaveError = () => {
    formsRepository.setDebugFailNextDraftSave(true);
    toast.message('Next autosave will fail (debug flag set)');
  };

  // undo/redo shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isEditable =
        target?.isContentEditable ||
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select';
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        // let native undo work inside text inputs/contenteditable
        if (isEditable) return;
        e.preventDefault();
        dispatch(undo());
      } else if (
        (e.key.toLowerCase() === 'z' && e.shiftKey) ||
        e.key.toLowerCase() === 'y'
      ) {
        if (isEditable && e.key.toLowerCase() !== 'y') return;
        e.preventDefault();
        dispatch(redo());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);

  const addPaletteItem = (item: PaletteItemDef, insertAfter: string | null) => {
    if (!form || !draft) return;
    if (item.kind === 'field') {
      let key = item.key;
      if (!key) {
        const base = item.type.replace(/[^a-z0-9]+/gi, '_').toLowerCase();
        let n = 1;
        key = `${base}_${nanoid(4)}`;
        while (
          existingFieldKeys.has(key) ||
          draft.ownFields.some((f) => f.key === key)
        ) {
          key = `${base}_${nanoid(4)}_${n++}`;
        }
      }
      if (item.key && existingFieldKeys.has(item.key)) {
        toast.error('This field is already in the form');
        return;
      }
      const libDef = item.key
        ? fieldsLib.find((f) => f.key === item.key)
        : undefined;
      const own: OwnField = {
        key,
        label: libDef?.label ?? item.label,
        type: (libDef?.type ?? item.type) as FieldType,
        placeholder: '',
        helpText: '',
        options: libDef?.options
          ? [...libDef.options]
          : [
                'select',
                'radio',
                'checkbox_group',
                'multiselect',
                'likert',
              ].includes(item.type)
            ? item.type === 'likert'
              ? [
                  'Strongly disagree',
                  'Disagree',
                  'Neutral',
                  'Agree',
                  'Strongly agree',
                ]
              : ['Option 1', 'Option 2', 'Option 3']
            : item.type === 'rating'
              ? ['1', '2', '3', '4', '5']
              : undefined,
        validation: libDef?.validation ? { ...libDef.validation } : undefined,
        required: false,
        hidden: false,
        insertAfter,
      };
      const next = clone(draft);
      if (insertAfter !== null) {
        for (const f of next.ownFields) {
          if (f.insertAfter === insertAfter) f.insertAfter = key;
        }
        for (const el of next.elements) {
          if (el.insertAfter === insertAfter) el.insertAfter = key;
        }
      }
      next.ownFields.push(own);
      applyEdit(next);
      selectItem(key);
      setAnnounce(`Added ${own.label} to canvas`);
    } else {
      const id = `el_${item.type}_${nanoid(6)}`;
      const elType = item.type as ElementType;
      const defaultProps = getDefaultElementProps(elType);
      if (elType === 'logo' && draft.settings.companyName) {
        defaultProps.alt = draft.settings.companyName;
      }
      const el: LayoutElement = {
        id,
        type: elType,
        props: defaultProps,
        insertAfter,
        hidden: false,
      };
      const next = clone(draft);
      if (insertAfter !== null) {
        for (const f of next.ownFields) {
          if (f.insertAfter === insertAfter) f.insertAfter = id;
        }
        for (const existingEl of next.elements) {
          if (existingEl.insertAfter === insertAfter)
            existingEl.insertAfter = id;
        }
      }
      next.elements.push(el);
      applyEdit(next);
      selectItem(id);
      setAnnounce(`Added ${item.label} section to canvas`);
    }
  };

  const hasPageSections = useMemo(
    () =>
      !!resolved?.items.some(
        (i) => i.kind === 'element' && isPageSectionType(i.element.type),
      ),
    [resolved],
  );

  const canAddFields = useMemo(() => {
    if (!hasPageSections) return true;
    if (!builder.selectedItemId || !resolved) return false;
    const sel = resolved.items.find(
      (i) => getItemId(i) === builder.selectedItemId,
    );
    if (!sel) return false;
    if (sel.kind === 'field') return true;
    return sel.element.type === 'form_section';
  }, [hasPageSections, builder.selectedItemId, resolved]);

  const onAddClick = (item: PaletteItemDef) => {
    if (!form || !draft) return;
    let after: string | null = builder.selectedItemId ?? null;

    if (item.kind === 'field') {
      if (!canAddFields) {
        toast.info('Select the Embedded Form Section first to add fields.');
        return;
      }
      if (resolved) {
        const selectedIsField =
          !!after &&
          resolved.items.some(
            (i) => i.kind === 'field' && i.field.key === after,
          );
        if (!selectedIsField) {
          const formSecIdx = resolved.items.findIndex(
            (i) => i.kind === 'element' && i.element.type === 'form_section',
          );
          if (formSecIdx !== -1) {
            let anchorId = getItemId(resolved.items[formSecIdx]);
            for (let i = formSecIdx + 1; i < resolved.items.length; i++) {
              const cur = resolved.items[i];
              if (cur.kind === 'field') {
                anchorId = cur.field.key;
              } else {
                break;
              }
            }
            after = anchorId;
          }
        }
      }
    } else if (item.kind === 'element' && resolved && after) {
      // Never anchor a page element/section inside the middle of form fields;
      // advance to the last contiguous field of the current form block.
      const selectedIdx = resolved.items.findIndex(
        (i) => getItemId(i) === after,
      );
      if (selectedIdx !== -1) {
        const selItem = resolved.items[selectedIdx];
        if (
          selItem.kind === 'field' ||
          (selItem.kind === 'element' &&
            selItem.element.type === 'form_section')
        ) {
          let lastFormItemId = after;
          for (let i = selectedIdx + 1; i < resolved.items.length; i++) {
            const cur = resolved.items[i];
            if (cur.kind === 'field') {
              lastFormItemId = cur.field.key;
            } else {
              break;
            }
          }
          after = lastFormItemId;
        }
      }
    }

    addPaletteItem(item, after);
  };

  const getInsertAfterForSlot = (slotIndex: number): string => {
    if (!resolved) return START_ANCHOR;
    return insertAfterForIndex(resolved, slotIndex);
  };

  const computeAnnouncedPosition = (
    activeStr: string,
    overStr: string | null,
  ): string | null => {
    if (!resolved || !overStr) return null;
    const activeIndex = resolved.items.findIndex(
      (i) => getItemId(i) === activeStr,
    );
    let targetIndex = slotIndexFromOverId(overStr, resolved.items.length);
    if (targetIndex === null) {
      const idx = resolved.items.findIndex((i) => getItemId(i) === overStr);
      if (idx >= 0) targetIndex = idx;
    }
    if (targetIndex === null) return null;
    let pos = targetIndex;
    if (activeIndex !== -1 && activeIndex < pos) pos = pos - 1;
    pos = Math.max(0, Math.min(resolved.items.length, pos));
    const human =
      activeIndex === -1
        ? Math.min(pos + 1, resolved.items.length + 1)
        : pos + 1;
    const total =
      activeIndex === -1 ? resolved.items.length + 1 : resolved.items.length;
    return `${human} of ${total}`;
  };

  const onDragStart = (e: DragStartEvent) => {
    const activeStr = String(e.active.id);
    setActiveId(activeStr);
    const data = e.active.data.current as unknown as
      { source?: string; item?: PaletteItemDef } | undefined;
    if (data?.source === 'palette') {
      setAnnounce(`Picked up ${data.item?.label ?? 'item'} from palette`);
    } else {
      const item = resolved?.items.find((i) => getItemId(i) === activeStr);
      if (item && resolved) {
        const idx = resolved.items.findIndex((i) => getItemId(i) === activeStr);
        setAnnounce(
          `Picked up ${resolvedItemLabel(item)}, position ${idx + 1} of ${resolved.items.length}`,
        );
      } else if (item) {
        setAnnounce(`Picked up ${resolvedItemLabel(item)}`);
      }
    }
  };

  const onDragOver = (e: DragOverEvent) => {
    const rawOverStr = e.over ? String(e.over.id) : null;
    const activeData = e.active.data.current as unknown as
      { source?: string; item?: PaletteItemDef } | undefined;
    let visualOverId = rawOverStr;

    if (
      rawOverStr &&
      !rawOverStr.startsWith('slot:') &&
      activeData?.source !== 'palette' &&
      resolved
    ) {
      const idx = resolved.items.findIndex((i) => getItemId(i) === rawOverStr);
      if (idx >= 0) {
        const pointerY =
          (e.activatorEvent as PointerEvent | null)?.clientY != null
            ? (e.activatorEvent as PointerEvent).clientY + (e.delta?.y ?? 0)
            : e.active.rect.current.translated
              ? e.active.rect.current.translated.top +
                e.active.rect.current.translated.height / 2
              : null;
        const overRect = e.over?.rect;
        const overMidY = overRect ? overRect.top + overRect.height / 2 : null;
        const slotIndex =
          pointerY != null && overMidY != null
            ? pointerY > overMidY
              ? idx + 1
              : idx
            : idx;
        visualOverId = `slot:${Math.max(0, Math.min(resolved.items.length, slotIndex))}`;
      }
    }

    setOverId(visualOverId);
    if (!activeId) return;
    const pos = computeAnnouncedPosition(activeId, visualOverId);
    if (!pos) return;
    if (activeData?.source === 'palette') {
      setAnnounce(
        `Moving ${activeData.item?.label ?? 'item'}, position ${pos}`,
      );
    } else {
      const item = resolved?.items.find((i) => getItemId(i) === activeId);
      if (item)
        setAnnounce(`Moving ${resolvedItemLabel(item)}, position ${pos}`);
    }
  };

  const onDragCancel = () => {
    setActiveId(null);
    setOverId(null);
    setAnnounce('Drag cancelled');
  };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);
    setOverId(null);
    if (!over || !form || !draft || !resolved) {
      setAnnounce('Drag cancelled');
      return;
    }
    const activeStr = String(active.id);
    const overStr = String(over.id);

    const pointerY =
      (e.activatorEvent as PointerEvent | null)?.clientY != null
        ? (e.activatorEvent as PointerEvent).clientY + (e.delta?.y ?? 0)
        : active.rect.current.translated
          ? active.rect.current.translated.top +
            active.rect.current.translated.height / 2
          : null;

    let targetIndex: number | null = slotIndexFromOverId(
      overStr,
      resolved.items.length,
    );
    if (targetIndex === null) {
      const idx = resolved.items.findIndex((i) => getItemId(i) === overStr);
      if (idx >= 0) {
        const overRect = over.rect;
        const overMidY = overRect ? overRect.top + overRect.height / 2 : null;
        if (pointerY != null && overMidY != null) {
          targetIndex = pointerY > overMidY ? idx + 1 : idx;
        } else {
          targetIndex = idx;
        }
      }
    }
    if (targetIndex === null) return;

    if (activeStr.startsWith('palette:')) {
      const data = active.data.current as any;
      const item = data?.item as PaletteItemDef | undefined;
      if (!item) return;
      const insertAfter = getInsertAfterForSlot(targetIndex);
      addPaletteItem(item, insertAfter);
      setAnnounce(`Dropped ${item.label} on canvas`);
      return;
    }

    const activeItem = resolved.items.find((i) => getItemId(i) === activeStr);
    if (!activeItem) return;
    if (activeItem.kind === 'field' && activeItem.field.locked) return;
    const oldIndex = resolved.items.findIndex(
      (i) => getItemId(i) === activeStr,
    );
    if (oldIndex === -1) return;

    let newIndex = targetIndex;
    if (oldIndex < newIndex) newIndex = newIndex - 1;
    const result = reorderResolvedItem({
      draft,
      resolved,
      formId: form.id,
      itemId: activeStr,
      targetIndex: newIndex,
    });
    if (!result) {
      setAnnounce('Item position unchanged');
      return;
    }
    applyEdit(result.nextDraft);
    setAnnounce(
      `Moved ${resolvedItemLabel(result.activeItem)} to position ${result.newIndex + 1} of ${resolved.items.length}`,
    );
  };

  const moveItem = (id: string, direction: 'up' | 'down') => {
    if (!form || !draft || !resolved) return;
    const oldIndex = resolved.items.findIndex((i) => getItemId(i) === id);
    if (oldIndex === -1) return;
    const newIndex =
      direction === 'up'
        ? Math.max(0, oldIndex - 1)
        : Math.min(resolved.items.length - 1, oldIndex + 1);
    const result = reorderResolvedItem({
      draft,
      resolved,
      formId: form.id,
      itemId: id,
      targetIndex: newIndex,
    });
    if (!result) return;
    applyEdit(result.nextDraft);
  };

  const updateOwnField = (
    key: string,
    patch: Partial<OwnField>,
    coalesceKey?: string,
  ) => {
    if (!draft) return;
    const next = clone(draft);
    const idx = next.ownFields.findIndex((f) => f.key === key);
    if (idx === -1) return;
    next.ownFields[idx] = { ...next.ownFields[idx], ...patch };
    applyEdit(next, coalesceKey);
  };
  const updateOwnElement = (
    id: string,
    patch: Partial<LayoutElement>,
    coalesceKey?: string,
  ) => {
    if (!draft) return;
    const next = clone(draft);
    const idx = next.elements.findIndex((e) => e.id === id);
    if (idx === -1) return;
    next.elements[idx] = {
      ...next.elements[idx],
      ...patch,
      props: { ...(next.elements[idx].props ?? {}), ...(patch.props ?? {}) },
    };
    applyEdit(next, coalesceKey);
  };
  const toggleElementHidden = (id: string, hidden: boolean) => {
    if (!draft) return;
    const next = clone(draft);
    const ownIdx = next.elements.findIndex((e) => e.id === id);
    if (ownIdx !== -1) {
      next.elements[ownIdx] = { ...next.elements[ownIdx], hidden };
    } else {
      next.elementOverrides = {
        ...(next.elementOverrides ?? {}),
        [id]: { ...(next.elementOverrides?.[id] ?? {}), hidden },
      };
    }
    applyEdit(next);
  };
  const setOverride = (key: string, patch: Record<string, unknown>) => {
    if (!draft) return;
    const next = clone(draft);
    next.overrides = {
      ...(next.overrides ?? {}),
      [key]: { ...(next.overrides?.[key] ?? {}), ...patch },
    };
    applyEdit(next);
  };
  const resetInherited = (key: string) => {
    if (!draft) return;
    const next = clone(draft);
    next.overrides = {
      ...(next.overrides ?? {}),
      [key]: {
        ...(next.overrides?.[key] ?? {}),
        label: undefined,
        placeholder: undefined,
        helpText: undefined,
        required: undefined,
        hidden: undefined,
        visibilityCondition: null,
      },
    };
    if (next.positionOverrides && key in next.positionOverrides) {
      const { [key]: _removed, ...rest } = next.positionOverrides;
      next.positionOverrides = rest;
    }
    if (next.elementOverrides && key in next.elementOverrides) {
      const { [key]: _removed, ...rest } = next.elementOverrides;
      next.elementOverrides = rest;
    }
    applyEdit(next);
  };
  const setElementOverride = (
    id: string,
    props: Record<string, unknown>,
    coalesceKey?: string,
  ) => {
    if (!draft) return;
    const next = clone(draft);
    next.elementOverrides = {
      ...(next.elementOverrides ?? {}),
      [id]: {
        ...(next.elementOverrides?.[id] ?? {}),
        props: { ...(next.elementOverrides?.[id]?.props ?? {}), ...props },
      },
    };
    applyEdit(next, coalesceKey);
  };
  const toggleLock = (keyOrId: string) => {
    if (!draft) return;
    const next = clone(draft);
    const locks = new Set(next.locks ?? []);
    if (locks.has(keyOrId)) locks.delete(keyOrId);
    else locks.add(keyOrId);
    next.locks = Array.from(locks);
    applyEdit(next);
  };
  const removeOwn = (id: string, kind: 'field' | 'element') => {
    if (!draft) return;
    const next = clone(draft);
    if (kind === 'field')
      next.ownFields = next.ownFields.filter((f) => f.key !== id);
    else next.elements = next.elements.filter((e) => e.id !== id);
    for (const f of next.ownFields)
      if (f.insertAfter === id) f.insertAfter = null;
    for (const e of next.elements)
      if (e.insertAfter === id) e.insertAfter = null;
    if (builder.selectedItemId === id) selectItem(null);
    applyEdit(next);
  };
  const updateSettings = (
    patch: Partial<FormContent['settings']>,
    coalesceKey?: string,
  ) => {
    if (!draft) return;
    applyEdit(
      { ...draft, settings: { ...draft.settings, ...patch } },
      coalesceKey,
    );
  };

  const renameForm = async (name: string) => {
    if (!form) return;
    const trimmed = name.trim();
    if (!trimmed || trimmed === form.name) return;
    try {
      const updated = await formsRepository.updateMeta(form.id, {
        name: trimmed,
      });
      dispatch(upsertForm(updated as any));
      toast.success('Form name updated');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to rename form');
    }
  };

  const renameFamily = async (name: string) => {
    if (!familyRoot) return;
    const trimmed = name.trim();
    const currentFamilyName = familyRoot.familyName ?? familyRoot.name;
    if (!trimmed || trimmed === currentFamilyName) return;
    try {
      const updated = await formsRepository.updateMeta(familyRoot.id, {
        familyName: trimmed,
      });
      dispatch(upsertForm(updated as any));
      toast.success('Family name updated');
    } catch (e: any) {
      toast.error(e?.message || 'Failed to rename family');
    }
  };

  const updateSteps = (steps: FormContent['steps']) => {
    if (!draft) return;
    applyEdit({ ...draft, steps });
  };

  const addStep = () => {
    if (!draft) return;
    const steps = draft.steps ?? [];
    const id = `step_${nanoid(6)}`;
    const next = clone(draft);
    next.steps = [...steps, { id, title: `Step ${steps.length + 1}` }];
    applyEdit(next);
  };

  const updateStep = (
    stepId: string,
    patch: { title?: string; description?: string },
  ) => {
    if (!draft) return;
    const steps = draft.steps ?? [];
    const next = clone(draft);
    next.steps = steps.map((s) => (s.id === stepId ? { ...s, ...patch } : s));
    applyEdit(next);
  };

  const removeStep = (stepId: string) => {
    if (!draft) return;
    const next = clone(draft);
    next.steps = (next.steps ?? []).filter((s) => s.id !== stepId);
    // Clear stepId from items that belonged to this step
    next.ownFields = next.ownFields.map((f) =>
      f.stepId === stepId ? { ...f, stepId: undefined } : f,
    );
    next.elements = next.elements.map((e) =>
      e.stepId === stepId ? { ...e, stepId: undefined } : e,
    );
    applyEdit(next);
  };

  const setItemStepId = (
    itemId: string,
    kind: 'field' | 'element',
    stepId: string | undefined,
  ) => {
    if (!draft) return;
    const next = clone(draft);
    if (kind === 'field') {
      const idx = next.ownFields.findIndex((f) => f.key === itemId);
      if (idx !== -1) next.ownFields[idx] = { ...next.ownFields[idx], stepId };
    } else {
      const idx = next.elements.findIndex((e) => e.id === itemId);
      if (idx !== -1) next.elements[idx] = { ...next.elements[idx], stepId };
    }
    applyEdit(next);
  };

  const selectedItem =
    resolved?.items.find((i) => getItemId(i) === builder.selectedItemId) ??
    null;

  const startPublish = async (opts?: {
    skipSave?: boolean;
    savedForm?: FormRecord;
  }) => {
    if (!form || !draft) return;
    const ownKeys = draft.ownFields.map((f) => f.key);
    const dup = ownKeys.find((k, i) => ownKeys.indexOf(k) !== i);
    if (dup) {
      toast.error(`Duplicate key: ${dup}`);
      return;
    }

    // If there are unsaved changes, go through Save impact preview first.
    if (!opts?.skipSave && hasUnsavedChanges) {
      const items = computeDraftImpactItems(draft, form, forms);
      setDraftImpactItems(items);
      setPropagateToDescendants(false);
      setSelectedPropagateIds(items.map((i) => i.formId));
      setDraftImpactAction('publish');
      setShowDraftImpact(true);
      return;
    }

    // Save draft before publish so publish uses the latest persisted draft.
    const currentForm = opts?.savedForm ?? form;
    let baseForms = forms;
    if (!opts?.skipSave) {
      // No unsaved changes but may have a saved draft to publish; ensure baseline is synced.
      lastSavedJson.current = JSON.stringify(draft);
    } else {
      // Already saved by confirmSaveDraft
      baseForms = forms.map((f) => (f.id === currentForm.id ? currentForm : f));
    }

    const contentToPublish = clone(draft);
    setPendingContent(contentToPublish);
    setPropagateToDescendants(false);
    const found = findPublishKeyConflicts(
      baseForms as any,
      currentForm.id,
      contentToPublish,
    );
    setConflicts(found);

    const descendants = computeImpact(
      baseForms as any,
      currentForm.id,
    ).affectedFormIds;
    const items: ImpactFormChange[] = descendants.map((id) => {
      const f = baseForms.find((x) => x.id === id)!;
      const hasKeyConflict = found.some((c) => c.descendantId === id);
      let changes: DescribedChange[] = [];
      try {
        // simulate parent published
        const simParent = {
          ...currentForm,
          draft: null,
          versions: [
            ...currentForm.versions,
            {
              id: '__pending__',
              formId: currentForm.id,
              versionNumber: 9999,
              status: 'published' as const,
              content: clone(contentToPublish),
              resolvedSnapshot: null,
              publishedAt: new Date().toISOString(),
            },
          ],
          publishedVersionId: '__pending__',
        } as FormRecord;
        // Simulate propagation so preview shows what would change if applied.
        const simForms = baseForms.map((x) => {
          if (x.id === currentForm.id) return simParent;
          if (descendants.includes(x.id)) {
            return {
              ...x,
              ancestorVersionPins: {
                ...(x.ancestorVersionPins ?? {}),
                [currentForm.id]: '__pending__',
              },
            } as FormRecord;
          }
          return x;
        });
        const beforeChain = getDraftResolutionChain(baseForms as any, id, {
          allowAncestorDraftFallback: true,
        });
        const dSim = simForms.find((x) => x.id === id)!;
        const dContent = dSim.draft ?? getPublishedContent(dSim);
        if (beforeChain && dContent) {
          const before = resolveForm(beforeChain.chain, beforeChain.ids);
          const after = resolveWithContent(
            simForms as any,
            id,
            dContent as any,
          );
          if (after) {
            const diff = diffResolvedForms(before as any, after as any);
            changes = describeResolvedDiff(diff, before as any, after as any);
          }
        }
      } catch {
        changes = [];
      }
      return { formId: id, formName: f?.name ?? id, changes, hasKeyConflict };
    });
    setImpactItems(items);
    setSelectedPropagateIds(items.map((i) => i.formId));

    // When coming from Save Draft popup (save+publish), don't show a second popup.
    if (opts?.skipSave) {
      if (found.length > 0) setShowConflict(true);
      else
        await doPublish(contentToPublish, baseForms, {
          propagateToDescendants,
          propagateToDescendantIds: propagateToDescendants
            ? selectedPropagateIds
            : undefined,
        });
      return;
    }

    // Direct publish (no unsaved changes): publish without impact popup.
    if (found.length > 0) setShowConflict(true);
    else
      await doPublish(contentToPublish, baseForms, {
        propagateToDescendants,
        propagateToDescendantIds: propagateToDescendants
          ? selectedPropagateIds
          : undefined,
      });
  };

  const doPublish = async (
    content: FormContent,
    baseForms: FormRecord[],
    options?: {
      propagateToDescendants?: boolean;
      propagateToDescendantIds?: string[];
    },
  ) => {
    if (!form) return;
    try {
      const working = baseForms.map((f) =>
        f.id === form.id ? { ...f, draft: clone(content) } : f,
      );
      const { updatedForms, publishedVersion } = publishFormWithPropagation(
        working as any,
        form.id,
        options,
      );
      await formsRepository.saveMany(updatedForms as any);
      for (const f of updatedForms) dispatch(upsertForm(f as any));
      const pubContent =
        updatedForms
          .find((f) => f.id === form.id)
          ?.versions.find((v) => v.id === publishedVersion.id)?.content ??
        content;
      dispatch(resetHistoryTo(clone(pubContent)));
      lastSavedJson.current = JSON.stringify(clone(pubContent));
      dispatch(
        setAutosaveStatus({
          status: 'saved',
          savedAt: new Date().toISOString(),
        }),
      );
      toast.success(`Published v${publishedVersion.versionNumber}`);
      setShowImpact(false);
      setShowConflict(false);
      setPendingContent(null);
      setPropagateToDescendants(false);
    } catch (e: any) {
      toast.error(e?.message || 'Failed to publish form');
    }
  };

  const onImpactContinue = async () => {
    setShowImpact(false);
    if (conflicts.length > 0) setShowConflict(true);
    else if (pendingContent)
      await doPublish(pendingContent, forms, {
        propagateToDescendants,
        propagateToDescendantIds: propagateToDescendants
          ? selectedPropagateIds
          : undefined,
      });
  };

  const buildConflictDetails = (): KeyConflictDetail[] => {
    return conflicts.map((c) => {
      const d = forms.find((f) => f.id === c.descendantId);
      const dContent = d ? (d.draft ?? getPublishedContent(d)) : null;
      const childOwn = dContent?.ownFields.find((f) => f.key === c.key);
      let childPosition = 'In child form (own field)';
      try {
        if (d) {
          const chain = getDraftResolutionChain(forms as any, d.id, {
            allowAncestorDraftFallback: true,
          });
          if (chain) {
            const r = resolveForm(chain.chain, chain.ids);
            const idx = r.items.findIndex(
              (i) => i.kind === 'field' && i.field.key === c.key,
            );
            if (idx === 0) childPosition = 'At top of form';
            else if (idx > 0) {
              const prev = r.items[idx - 1];
              childPosition = `After "${resolvedItemLabel(prev)}"`;
            }
          }
        }
      } catch {}
      const parentField = pendingContent?.ownFields.find(
        (f) => f.key === c.key,
      );
      return {
        key: c.key,
        descendantFormId: c.descendantId,
        descendantName: c.descendantName,
        childLabel: childOwn?.label,
        childPosition,
        parentLabel: parentField?.label,
      };
    });
  };

  const onMergeConflicts = async () => {
    if (!form || !pendingContent) return;
    setShowConflict(false);
    try {
      const mergedForms = applyConflictMerges(
        forms as any,
        pendingContent,
        conflicts,
      );
      await formsRepository.saveMany(mergedForms as any);
      for (const f of mergedForms) dispatch(upsertForm(f as any));
      await doPublish(pendingContent, mergedForms as any, {
        propagateToDescendants,
      });
    } catch (e: any) {
      toast.error(e?.message || 'Failed to merge conflicts');
    }
  };

  const restoreVersion = (content: FormContent) => {
    if (!form) return;
    applyEdit(clone(content));
    toast.success('Version restored as draft (undoable)');
  };

  if (uiError) {
    return (
      <ErrorState
        title="Could not load builder"
        message={uiError}
        onRetry={() => void dispatch(bootstrapApp())}
      />
    );
  }

  if (!uiInitialized) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-64" />
        </div>
        <Skeleton className="h-[70vh] w-full" />
      </div>
    );
  }

  if (!form) {
    return (
      <ErrorState
        title="Form not found"
        message="The requested form could not be found."
        onRetry={() => void dispatch(bootstrapApp())}
      />
    );
  }

  if (!draft) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-9 w-64" />
        </div>
        <Skeleton className="h-[70vh] w-full" />
      </div>
    );
  }

  const activeItem =
    resolved?.items.find((i) => getItemId(i) === activeId) ?? null;
  const previewResolved = resolved;

  const onDuplicateSelected = () => {
    if (!draft || !selectedItem) return;
    const next = clone(draft);
    if (selectedItem.kind === 'field') {
      const src = next.ownFields.find((f) => f.key === selectedItem.field.key);
      if (!src) return;
      let key = `${src.key}_copy_${nanoid(4)}`;
      while (
        existingFieldKeys.has(key) ||
        next.ownFields.some((f) => f.key === key)
      ) {
        key = `${src.key}_copy_${nanoid(4)}`;
      }
      next.ownFields.push({
        ...clone(src),
        key,
        label: `${src.label} copy`,
        insertAfter: src.key,
      });
      applyEdit(next);
      selectItem(key);
      setAnnounce(`Duplicated ${src.label}`);
    } else {
      const src = next.elements.find((e) => e.id === selectedItem.element.id);
      if (!src) return;
      const id = `el_${src.type}_${nanoid(6)}`;
      next.elements.push({
        ...clone(src),
        id,
        insertAfter: src.id,
        props: { ...(src.props ?? {}) },
      });
      applyEdit(next);
      selectItem(id);
      setAnnounce(`Duplicated ${resolvedItemLabel(selectedItem)}`);
    }
  };

  const formStatus = getFormStatus(form);

  return (
    <div
      className={cn(
        'dark:bg-background flex min-h-0 flex-1 flex-col bg-[#F7F8FC]',
        isFullscreen && 'fixed inset-0 z-50',
      )}
    >
      <div className="dark:bg-card border-b bg-white px-4 py-3 md:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href="/pages"
                className="text-muted-foreground hover:text-foreground dark:bg-card inline-flex size-9 items-center justify-center rounded-md border bg-white transition-colors hover:bg-slate-50"
                aria-label="Back to forms"
              >
                <ArrowLeft className="size-4" />
              </Link>
              <div className="min-w-0">
                <h1 className="dark:text-foreground truncate text-lg font-semibold tracking-tight text-[#17213D]">
                  {form.name}
                </h1>
                <p className="text-sm text-[#75809A]">
                  Add page sections &amp; form fields, customize them, and
                  publish when ready.
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/pages/${form.id}/preview`}
              className={cn(
                buttonVariants({ variant: 'outline', size: 'default' }),
                'h-10 gap-2 border-[#E5E9F2] bg-white text-[#17213D] hover:bg-slate-50',
              )}
            >
              <Eye className="size-4" />
              Preview
            </Link>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-2 border-[#E5E9F2] bg-white text-[#17213D] hover:bg-slate-50"
              onClick={revertDraft}
              disabled={
                !hasUnsavedChanges || builder.autosaveStatus === 'saving'
              }
            >
              Revert
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-2 border-[#E5E9F2] bg-white text-[#17213D] hover:bg-slate-50"
              onClick={doRetrySave}
              disabled={
                !hasUnsavedChanges || builder.autosaveStatus === 'saving'
              }
            >
              <Save className="size-4" />
              Save Draft
            </Button>
            <Button
              type="button"
              className="h-10 gap-2 bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
              onClick={() => void startPublish()}
              disabled={
                !hasDraftToPublish || builder.autosaveStatus === 'saving'
              }
            >
              Save &amp; Publish
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10 gap-2 border-[#E5E9F2] bg-white text-[#17213D] hover:bg-slate-50 xl:hidden"
              onClick={() => setPropertiesSheetOpen(true)}
            >
              Properties
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                className="inline-flex size-10 items-center justify-center rounded-md border border-[#E5E9F2] bg-white text-sm hover:bg-slate-50"
                aria-label="More actions"
              >
                <MoreHorizontal className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuItem onClick={() => setHistoryOpen(true)}>
                  <History className="mr-2 size-4" /> Version history
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setCreateChildOpen(true)}>
                  Create child page
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setDetachOpen(true)}
                  disabled={!form.parentFormId}
                >
                  Detach from parent
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={triggerDebugSaveError}>
                  Simulate save error (debug)
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete page
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {formStatus === 'unpublished_changes' ? (
            <Badge variant="secondary" className="rounded-md">
              Unpublished changes
            </Badge>
          ) : formStatus === 'draft' ? (
            <Badge variant="outline" className="rounded-md">
              Draft
            </Badge>
          ) : (
            <Badge className="rounded-md border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
              Up to date
            </Badge>
          )}
          <AutosaveIndicator
            status={builder.autosaveStatus}
            lastSavedAt={builder.lastSavedAt}
            error={builder.autosaveError}
            onRetry={doRetrySave}
            onTriggerDebugError={triggerDebugSaveError}
          />
        </div>
      </div>

      <div
        className="mx-4 mt-3 rounded-md border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 lg:hidden dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200"
        role="status"
      >
        Use a larger screen to edit this form. The builder requires a viewport
        width of at least 1024px.
      </div>

      <div className="hidden min-h-0 flex-1 flex-col overflow-hidden lg:flex">
        <DndContext
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
          onDragCancel={onDragCancel}
          autoScroll={{ threshold: { x: 0.15, y: 0.15 } }}
        >
          <div className="flex h-full min-h-0 min-w-0 flex-1 items-stretch gap-3 overflow-hidden p-3 md:gap-4 md:p-4">
            <div className="flex h-full min-h-0 w-[248px] shrink-0 flex-col overflow-hidden xl:w-[268px]">
              <BuilderPalette
                items={PALETTE_ITEMS}
                existingFieldKeys={existingFieldKeys}
                canAddFields={canAddFields}
                hideFormFields={hasPageSections}
                onAdd={onAddClick}
                canvasItems={resolved?.items ?? []}
                selectedId={builder.selectedItemId}
                onSelectCanvasItem={(id) => {
                  selectItem(id);
                  requestAnimationFrame(() => {
                    document
                      .querySelector(
                        `[data-canvas-item-id="${CSS.escape(id)}"]`,
                      )
                      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  });
                }}
              />
            </div>

            <div className="flex h-full min-h-0 min-w-[550px] flex-1 flex-col overflow-hidden">
              <BuilderCanvas
                formId={form.id}
                form={form}
                draft={draft}
                items={resolved?.items ?? []}
                selectedId={builder.selectedItemId}
                onSelect={selectItem}
                onRemoveOwn={removeOwn}
                onDuplicateSelected={onDuplicateSelected}
                onToggleElementHidden={toggleElementHidden}
                onMoveItem={moveItem}
                dragActive={!!activeId}
                overId={overId}
                canvasTab={canvasTab}
                onCanvasTabChange={setCanvasTab}
                zoom={zoom}
                onZoomChange={setZoom}
                isFullscreen={isFullscreen}
                onToggleFullscreen={() => setIsFullscreen((v) => !v)}
                canUndo={builder.past.length > 0}
                canRedo={builder.future.length > 0}
                onUndo={() => dispatch(undo())}
                onRedo={() => dispatch(redo())}
                previewMode={builder.previewMode}
                onPreviewModeChange={(m) => dispatch(setPreviewMode(m))}
                onUpdateSettings={updateSettings}
                previewResolved={previewResolved as any}
                onAddSection={() =>
                  addPaletteItem(
                    { kind: 'element', type: 'section', label: 'Section' },
                    null,
                  )
                }
              />
            </div>

            <div className="hidden h-full min-h-0 w-[300px] shrink-0 flex-col overflow-hidden xl:flex xl:w-[340px]">
              <BuilderPropertiesPanel
                form={form}
                draft={draft}
                selectedItem={selectedItem as ResolvedItem | null}
                resolvedItems={resolved?.items ?? []}
                onUpdateOwnField={updateOwnField}
                onUpdateOwnElement={updateOwnElement}
                onSetElementOverride={setElementOverride}
                onToggleElementHidden={toggleElementHidden}
                onSetOverride={setOverride}
                onResetInherited={resetInherited}
                onToggleLock={toggleLock}
                onRemoveOwn={removeOwn}
                onUpdateSettings={updateSettings}
                onClose={() => selectItem(null)}
                onDuplicateSelected={onDuplicateSelected}
                onAddStep={addStep}
                onUpdateStep={updateStep}
                onRemoveStep={removeStep}
                onSetItemStepId={setItemStepId}
                formName={form.name}
                familyName={
                  familyRoot?.familyName ?? familyRoot?.name ?? form.name
                }
                isRoot={!form.parentFormId}
                onRenameForm={(name) => void renameForm(name)}
                onRenameFamily={(name) => void renameFamily(name)}
                paletteItems={PALETTE_ITEMS}
                existingFieldKeys={existingFieldKeys}
                onAddFormField={onAddClick}
              />
            </div>
          </div>
          <DragOverlay dropAnimation={null}>
            {activeId ? (
              <div className="rounded-md border bg-white px-3 py-2 text-sm shadow-lg">
                {activeId.startsWith('palette:')
                  ? 'Adding item…'
                  : activeItem
                    ? resolvedItemLabel(activeItem)
                    : 'Moving…'}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <Sheet open={propertiesSheetOpen} onOpenChange={setPropertiesSheetOpen}>
        <SheetContent
          side="right"
          className="w-[min(92vw,360px)] p-0 sm:max-w-[360px]"
          showCloseButton={false}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>Field properties</SheetTitle>
          </SheetHeader>
          <div className="h-full min-h-0">
            <BuilderPropertiesPanel
              form={form}
              draft={draft}
              selectedItem={selectedItem as ResolvedItem | null}
              resolvedItems={resolved?.items ?? []}
              onUpdateOwnField={updateOwnField}
              onUpdateOwnElement={updateOwnElement}
              onSetElementOverride={setElementOverride}
              onToggleElementHidden={toggleElementHidden}
              onSetOverride={setOverride}
              onResetInherited={resetInherited}
              onToggleLock={toggleLock}
              onRemoveOwn={removeOwn}
              onUpdateSettings={updateSettings}
              onClose={() => {
                selectItem(null);
                setPropertiesSheetOpen(false);
              }}
              onDuplicateSelected={onDuplicateSelected}
              onAddStep={addStep}
              onUpdateStep={updateStep}
              onRemoveStep={removeStep}
              onSetItemStepId={setItemStepId}
              formName={form.name}
              familyName={
                familyRoot?.familyName ?? familyRoot?.name ?? form.name
              }
              isRoot={!form.parentFormId}
              onRenameForm={(name) => void renameForm(name)}
              onRenameFamily={(name) => void renameFamily(name)}
              paletteItems={PALETTE_ITEMS}
              existingFieldKeys={existingFieldKeys}
              onAddFormField={onAddClick}
            />
          </div>
        </SheetContent>
      </Sheet>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announce}
      </div>

      <VersionHistoryDrawer
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        versions={form.versions}
        currentDraft={draft}
        onRestore={restoreVersion}
      />
      <ImpactPreviewDialog
        open={showImpact}
        onOpenChange={setShowImpact}
        items={impactItems}
        propagateToDescendants={propagateToDescendants}
        onPropagateChange={(v) => {
          setPropagateToDescendants(v);
          if (v) setSelectedPropagateIds(impactItems.map((i) => i.formId));
        }}
        selectedFormIds={selectedPropagateIds}
        onSelectedFormIdsChange={setSelectedPropagateIds}
        onContinue={onImpactContinue}
        onCancel={() => {
          setShowImpact(false);
          setPendingContent(null);
          setPropagateToDescendants(false);
        }}
      />
      <ImpactPreviewDialog
        open={showDraftImpact}
        onOpenChange={setShowDraftImpact}
        items={draftImpactItems}
        mode="draft"
        propagateToDescendants={propagateToDescendants}
        onPropagateChange={(v) => {
          setPropagateToDescendants(v);
          if (v) setSelectedPropagateIds(draftImpactItems.map((i) => i.formId));
        }}
        selectedFormIds={selectedPropagateIds}
        onSelectedFormIdsChange={setSelectedPropagateIds}
        onContinue={() => void confirmSaveDraft()}
        onCancel={() => setShowDraftImpact(false)}
      />
      <KeyConflictDialog
        open={showConflict}
        onOpenChange={setShowConflict}
        conflicts={buildConflictDetails()}
        onMerge={onMergeConflicts}
        onCancel={() => {
          setShowConflict(false);
          setPendingContent(null);
        }}
      />
      <CreateChildDialog
        open={createChildOpen}
        onOpenChange={setCreateChildOpen}
        parentFormId={form.id}
      />
      <DetachDialog
        open={detachOpen}
        onOpenChange={setDetachOpen}
        formId={form.id}
        onDetached={() => router.refresh()}
      />
      <DeleteFormDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        formId={form.id}
        onDeleted={() => router.push('/pages')}
      />
    </div>
  );
}
