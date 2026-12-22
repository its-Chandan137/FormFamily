'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Eye, ListOrdered, Monitor, Smartphone } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { FormRenderer } from '@/components/renderer/FormRenderer';
import {
  PreviewSectionOrderPanel,
  type PreviewSectionSummary,
} from '@/components/preview/PreviewSectionOrderPanel';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { bootstrapApp } from '@/store/bootstrap';
import { updateFormDraft } from '@/store/slices/formsSlice';
import { getDraftResolutionChain, resolveForm } from '@/lib/forms';
import { ErrorState } from '@/components/shared/ScreenStates';
import {
  ensureDraft,
  getItemId,
  reorderResolvedItem,
} from '@/lib/builder/helpers';
import { isPageSectionType, SECTION_REGISTRY } from '@/lib/builder/sections';
import type { FormContent, ResolvedForm } from '@/types';

export default function FormPreviewPage() {
  const params = useParams<{ formId: string }>();
  const formId = params?.formId as string;
  const dispatch = useAppDispatch();
  const forms = useAppSelector((s) => s.forms.items);
  const initialized = useAppSelector((s) => s.ui.initialized);
  const error = useAppSelector((s) => s.ui.error);
  const form = forms.find((f) => f.id === formId) ?? null;
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>(
    'desktop',
  );
  const [showSectionOrder, setShowSectionOrder] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderSaved, setOrderSaved] = useState(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    };
  }, []);

  if (!initialized && !error) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 p-4" aria-busy="true">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-[500px] w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-4xl p-4">
        <ErrorState
          title="Could not load preview"
          message={error}
          onRetry={() => void dispatch(bootstrapApp())}
        />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="space-y-4 p-6">
        <ErrorState
          title="Form not found"
          message="The requested form could not be found."
        />
        <Link
          href="/forms"
          className={cn(buttonVariants({ variant: 'outline' }))}
        >
          Back to forms
        </Link>
      </div>
    );
  }

  let draft: FormContent | null = null;
  let resolved: ResolvedForm | null = null;
  try {
    draft = ensureDraft(form);
    const chain = getDraftResolutionChain(
      forms.map((f) => (f.id === form.id ? { ...f, draft: draft! } : f)) as any,
      form.id,
      { allowAncestorDraftFallback: true },
    );
    if (chain) resolved = resolveForm(chain.chain, chain.ids);
  } catch {
    resolved = null;
  }

  const isFullPage = Boolean(
    resolved?.items.some(
      (item) => item.kind === 'element' && isPageSectionType(item.element.type),
    ),
  );

  const pageSections: PreviewSectionSummary[] = resolved
    ? resolved.items
        .filter(
          (item) =>
            item.kind === 'element' &&
            (isPageSectionType(item.element.type) ||
              (isFullPage &&
                (item.element.type === 'section' ||
                  item.element.type === 'richtext' ||
                  item.element.type === 'heading'))),
        )
        .map((item) => {
          const el = (
            item as Extract<
              (typeof resolved.items)[number],
              { kind: 'element' }
            >
          ).element;
          const rawLabel = el.sectionLabel?.trim();
          const registryLabel = SECTION_REGISTRY[el.type]?.label;
          const label =
            rawLabel && !(rawLabel === 'Body Section' && el.type !== 'section')
              ? rawLabel
              : registryLabel || el.type;
          return {
            id: el.id,
            label,
            type: el.type,
            locked: Boolean(
              (
                item as Extract<
                  (typeof resolved.items)[number],
                  { kind: 'element' }
                >
              ).locked,
            ),
            hidden: Boolean(el.hidden),
          };
        })
    : [];

  const persistOrder = async (nextDraft: FormContent, movedId: string) => {
    setActiveSectionId(movedId);
    setSavingOrder(true);
    setOrderSaved(false);
    try {
      await dispatch(updateFormDraft({ formId: form.id, draft: nextDraft }));
      setOrderSaved(true);
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setOrderSaved(false), 2000);
    } finally {
      setSavingOrder(false);
    }
  };

  const handleReorder = (activeId: string, overId: string) => {
    if (!draft || !resolved) return;
    const overIndex = resolved.items.findIndex((i) => getItemId(i) === overId);
    if (overIndex === -1) return;
    const result = reorderResolvedItem({
      draft,
      resolved,
      formId: form.id,
      itemId: activeId,
      targetIndex: overIndex,
    });
    if (!result) return;
    void persistOrder(result.nextDraft, activeId);
  };

  const handleMove = (id: string, direction: 'up' | 'down') => {
    if (!draft || !resolved) return;
    const sectionIdx = pageSections.findIndex((s) => s.id === id);
    if (sectionIdx === -1) return;
    const targetSectionIdx =
      direction === 'up' ? sectionIdx - 1 : sectionIdx + 1;
    if (targetSectionIdx < 0 || targetSectionIdx >= pageSections.length) return;
    const targetId = pageSections[targetSectionIdx].id;
    const targetIndex = resolved.items.findIndex(
      (i) => getItemId(i) === targetId,
    );
    if (targetIndex === -1) return;
    const result = reorderResolvedItem({
      draft,
      resolved,
      formId: form.id,
      itemId: id,
      targetIndex,
    });
    if (!result) return;
    void persistOrder(result.nextDraft, id);
  };

  const handleSelectSection = (id: string) => {
    setActiveSectionId(id);
    const el = document.querySelector(`[data-section-id="${CSS.escape(id)}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isFullPage) return;
    const target = e.target as HTMLElement | null;
    const sectionEl = target?.closest<HTMLElement>('[data-section-id]');
    const id = sectionEl?.dataset.sectionId;
    if (!id) return;
    setActiveSectionId(id);
    if (!showSectionOrder) setShowSectionOrder(true);
    requestAnimationFrame(() => {
      const row = document.querySelector(
        `[data-order-section-id="${CSS.escape(id)}"]`,
      );
      row?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  return (
    <div
      className={cn(
        'mx-auto space-y-4',
        isFullPage ? 'max-w-[1440px]' : 'max-w-5xl',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/pages/${form.id}/edit`}
          className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }))}
        >
          <ArrowLeft className="mr-2 size-4" />
          Back to builder
        </Link>
        <div className="flex items-center gap-3">
          <div className="text-muted-foreground hidden items-center gap-2 text-sm sm:flex">
            <Eye className="size-4" />
            Applicant preview
          </div>
          {isFullPage ? (
            <Button
              type="button"
              size="sm"
              variant={showSectionOrder ? 'secondary' : 'outline'}
              onClick={() => setShowSectionOrder((v) => !v)}
              aria-pressed={showSectionOrder}
              className="gap-1.5"
            >
              <ListOrdered className="size-4" />
              Section order
            </Button>
          ) : null}
          <div className="bg-background flex items-center rounded-md border p-0.5">
            <Button
              type="button"
              size="sm"
              variant={previewMode === 'desktop' ? 'secondary' : 'ghost'}
              onClick={() => setPreviewMode('desktop')}
              aria-label="Desktop preview"
              className="gap-1.5"
            >
              <Monitor className="size-4" />
              Desktop
            </Button>
            <Button
              type="button"
              size="sm"
              variant={previewMode === 'mobile' ? 'secondary' : 'ghost'}
              onClick={() => setPreviewMode('mobile')}
              aria-label="Mobile preview"
              className="gap-1.5"
            >
              <Smartphone className="size-4" />
              Mobile
            </Button>
          </div>
        </div>
      </div>
      <div className="border-border bg-muted/40 rounded-md border p-4">
        <div className="font-medium">Preview: submissions are disabled</div>
        <p className="text-muted-foreground mt-1 text-sm">
          This preview resolves the current draft against ancestors’ published
          versions. Submissions from this screen are disabled.
        </p>
      </div>
      {resolved ? (
        isFullPage && showSectionOrder ? (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div
              onClickCapture={handlePreviewClick}
              className={cn(
                'bg-background overflow-x-clip rounded-lg border p-0',
                previewMode === 'mobile' ? 'mx-auto max-w-[390px]' : 'w-full',
              )}
            >
              <FormRenderer
                resolved={resolved}
                onSubmit={() => {}}
                disableSubmit
                submitLabel="Submit (preview disabled)"
                previewMode={previewMode}
              />
            </div>
            <PreviewSectionOrderPanel
              sections={pageSections}
              activeSectionId={activeSectionId}
              saving={savingOrder}
              saved={orderSaved}
              onSelectSection={handleSelectSection}
              onReorder={handleReorder}
              onMove={handleMove}
              onClose={() => setShowSectionOrder(false)}
            />
          </div>
        ) : (
          <div
            onClickCapture={handlePreviewClick}
            className={cn(
              'bg-background overflow-x-clip rounded-lg border',
              isFullPage ? 'p-0' : 'p-4 sm:p-8',
              previewMode === 'mobile' ? 'mx-auto max-w-[390px]' : 'w-full',
            )}
          >
            <FormRenderer
              resolved={resolved}
              onSubmit={() => {}}
              disableSubmit
              submitLabel="Submit (preview disabled)"
              previewMode={previewMode}
            />
          </div>
        )
      ) : (
        <p className="text-muted-foreground text-sm">
          Unable to render preview for this form.
        </p>
      )}
    </div>
  );
}
