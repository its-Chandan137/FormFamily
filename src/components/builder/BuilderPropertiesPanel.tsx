'use client';

import { useState } from 'react';
import type { ChangeEvent } from 'react';
import { ChevronDown, Copy, Lock, Settings2, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RichTextEditor } from '@/components/builder/RichTextEditor';
import { PageSectionProperties } from '@/components/builder/PageSectionProperties';
import { SectionAppearanceControls } from '@/components/builder/SectionAppearanceControls';
import { EmbeddedFormFieldsSection } from '@/components/builder/EmbeddedFormFieldsSection';
import type { PaletteItemDef } from '@/components/builder/BuilderPalette';
import { ThemeAndMotionPicker } from '@/components/builder/ThemeAndMotionPicker';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { FieldTypeIcon } from '@/components/shared/FieldTypeIcon';
import { isPageSectionType, SECTION_REGISTRY } from '@/lib/builder/sections';
import { cn } from '@/lib/utils';
import type {
  FormContent,
  FormRecord,
  LayoutElement,
  OwnField,
  ResolvedItem,
  VisibilityCondition,
} from '@/types';

function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

function friendlyTypeLabel(type: string) {
  const map: Record<string, string> = {
    text: 'Short answer',
    textarea: 'Long answer',
    number: 'Number',
    email: 'Email address',
    phone: 'Phone number',
    select: 'Dropdown',
    multiselect: 'Multi-select',
    date: 'Date',
    time: 'Time',
    datetime: 'Date & time',
    daterange: 'Date range',
    checkbox: 'Checkbox',
    checkbox_group: 'Multiple choices',
    radio: 'Single choice',
    toggle: 'Yes / No switch',
    file: 'File upload',
    file_multiple: 'Multiple files',
    address_group: 'Address',
    name_group: 'Full name',
    rating: 'Star rating',
    slider: 'Slider',
    signature: 'Signature',
    hidden: 'Hidden field',
    repeater: 'Repeatable group',
    likert: 'Opinion scale',
    currency: 'Money amount',
    logo: 'Logo',
    heading: 'Heading',
    richtext: 'Text block',
    divider: 'Divider line',
    section: 'Section',
  };
  const sectionMeta = SECTION_REGISTRY[type as keyof typeof SECTION_REGISTRY];
  if (sectionMeta) return sectionMeta.label;
  return map[type] ?? type;
}

function SimpleSection({
  title,
  description,
  children,
  defaultOpen = false,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl border border-[#E5E9F2]">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <div>
          <div className="text-sm font-medium text-[#17213D]">{title}</div>
          {description ? (
            <div className="text-xs text-[#75809A]">{description}</div>
          ) : null}
        </div>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-[#75809A] transition-transform',
            !open && '-rotate-90',
          )}
        />
      </button>
      {open ? (
        <div className="space-y-3 border-t border-[#E5E9F2] px-3 py-3">
          {children}
        </div>
      ) : null}
    </div>
  );
}

function OptionsEditor({
  fieldKey,
  options,
  disabled,
  onUpdateOptions,
}: {
  fieldKey: string;
  options: string[];
  disabled?: boolean;
  onUpdateOptions: (next: string[], coalesceKey?: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-[#17213D]">Choices</Label>
        <button
          type="button"
          disabled={disabled}
          className="text-xs font-medium text-[#2563EB] hover:underline disabled:opacity-50"
          onClick={() =>
            onUpdateOptions([...options, `Option ${options.length + 1}`])
          }
        >
          + Add choice
        </button>
      </div>
      <div className="space-y-2">
        {options.map((opt, idx) => (
          <div key={`${fieldKey}-${idx}`} className="flex items-center gap-2">
            <Input
              value={opt}
              disabled={disabled}
              onChange={(e) => {
                const next = [...options];
                next[idx] = e.target.value;
                onUpdateOptions(next, `field.${fieldKey}.options.${idx}`);
              }}
              className="h-10 border-[#E5E9F2]"
              placeholder={`Option ${idx + 1}`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              disabled={disabled}
              className="text-[#75809A] hover:text-red-600"
              aria-label={`Remove option ${opt || idx + 1}`}
              onClick={() =>
                onUpdateOptions(options.filter((_, i) => i !== idx))
              }
            >
              <X className="size-4" />
            </Button>
          </div>
        ))}
        {options.length === 0 ? (
          <p className="text-xs text-[#75809A]">
            Add choices people can pick from.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function FieldValidationControls({
  fieldType,
  validation,
  disabled,
  onUpdateValidation,
}: {
  fieldType: string;
  validation: OwnField['validation'];
  disabled?: boolean;
  onUpdateValidation: (next: NonNullable<OwnField['validation']>) => void;
}) {
  const v = validation ?? {};
  return (
    <>
      {['text', 'textarea', 'email', 'phone'].includes(fieldType) ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 text-xs">
            <span className="text-[#4B587C]">Min length</span>
            <Input
              type="number"
              className="h-9"
              disabled={disabled}
              value={v.min ?? ''}
              onChange={(e) =>
                onUpdateValidation({
                  ...v,
                  min: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#4B587C]">Max length</span>
            <Input
              type="number"
              className="h-9"
              disabled={disabled}
              value={v.max ?? ''}
              onChange={(e) =>
                onUpdateValidation({
                  ...v,
                  max: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </label>
        </div>
      ) : null}

      {['number', 'currency', 'rating', 'slider'].includes(fieldType) ? (
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1 text-xs">
            <span className="text-[#4B587C]">Min value</span>
            <Input
              type="number"
              className="h-9"
              disabled={disabled}
              value={v.min ?? ''}
              onChange={(e) =>
                onUpdateValidation({
                  ...v,
                  min: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#4B587C]">Max value</span>
            <Input
              type="number"
              className="h-9"
              disabled={disabled}
              value={v.max ?? ''}
              onChange={(e) =>
                onUpdateValidation({
                  ...v,
                  max: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
          </label>
        </div>
      ) : null}

      {['file', 'file_multiple'].includes(fieldType) ? (
        <div className="space-y-2">
          <label className="space-y-1 text-xs">
            <span className="text-[#4B587C]">
              Allowed file types (comma separated)
            </span>
            <Input
              className="h-9"
              disabled={disabled}
              value={(v.allowedFileTypes ?? []).join(', ')}
              onChange={(e) =>
                onUpdateValidation({
                  ...v,
                  allowedFileTypes: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              placeholder="pdf, png, jpg"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-[#4B587C]">Max file size (MB)</span>
            <Input
              type="number"
              className="h-9"
              disabled={disabled}
              value={v.maxFileSizeMb ?? ''}
              onChange={(e) =>
                onUpdateValidation({
                  ...v,
                  maxFileSizeMb: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
            />
          </label>
        </div>
      ) : null}
    </>
  );
}

function VisibilityEditor({
  resolvedItems,
  value,
  onChange,
}: {
  resolvedItems: ResolvedItem[];
  value?: VisibilityCondition;
  onChange: (next: VisibilityCondition | undefined) => void;
}) {
  const controllers = resolvedItems.filter(
    (i) =>
      i.kind === 'field' &&
      ['select', 'radio', 'checkbox'].includes(i.field.type),
  );
  const selectedController = controllers.find(
    (i) => i.kind === 'field' && i.field.key === value?.fieldKey,
  );
  const controllerField =
    selectedController?.kind === 'field' ? selectedController.field : null;

  return (
    <div className="space-y-2">
      <p className="text-xs text-[#75809A]">
        Only show this question when another answer matches.
      </p>
      <div className="space-y-1.5">
        <Label className="text-xs text-[#4B587C]">Show when</Label>
        <select
          className="h-10 w-full rounded-lg border border-[#E5E9F2] bg-white px-2 text-sm"
          value={value?.fieldKey ?? ''}
          onChange={(e) => {
            const fieldKey = e.target.value;
            if (!fieldKey) return onChange(undefined);
            const field = controllers.find(
              (i) => i.kind === 'field' && i.field.key === fieldKey,
            );
            if (!field || field.kind !== 'field') return;
            if (field.field.type === 'checkbox') {
              onChange({ fieldKey, operator: 'equals', value: 'true' });
            } else {
              onChange({
                fieldKey,
                operator: 'equals',
                value: field.field.options?.[0] ?? '',
              });
            }
          }}
        >
          <option value="">Always show</option>
          {controllers.map((i) =>
            i.kind === 'field' ? (
              <option key={i.field.key} value={i.field.key}>
                {i.field.label}
              </option>
            ) : null,
          )}
        </select>
      </div>
      {controllerField && controllerField.type !== 'checkbox' ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <Label className="text-xs text-[#4B587C]">Condition</Label>
            <select
              className="h-10 w-full rounded-lg border border-[#E5E9F2] bg-white px-2 text-sm"
              value={value?.operator ?? 'equals'}
              onChange={(e) => {
                const operator = e.target
                  .value as VisibilityCondition['operator'];
                if (!value) return;
                onChange({
                  fieldKey: value.fieldKey,
                  operator,
                  value: value.value || controllerField.options?.[0] || '',
                });
              }}
            >
              <option value="equals">Is</option>
              <option value="not_equals">Is not</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-[#4B587C]">Value</Label>
            <select
              className="h-10 w-full rounded-lg border border-[#E5E9F2] bg-white px-2 text-sm"
              value={value?.value ?? ''}
              onChange={(e) =>
                value && onChange({ ...value, value: e.target.value })
              }
            >
              {(controllerField.options ?? []).map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : null}
      {controllerField?.type === 'checkbox' && value ? (
        <div className="space-y-1.5">
          <Label className="text-xs text-[#4B587C]">State</Label>
          <select
            className="h-10 w-full rounded-lg border border-[#E5E9F2] bg-white px-2 text-sm"
            value={value.value}
            onChange={(e) =>
              onChange({ ...value, operator: 'equals', value: e.target.value })
            }
          >
            <option value="true">Checked</option>
            <option value="false">Not checked</option>
          </select>
        </div>
      ) : null}
    </div>
  );
}

function OwnFieldProperties({
  field,
  resolvedItems,
  onUpdate,
  onDelete,
  onDuplicate,
  onToggleLock,
  isLocked,
  steps,
  onSetStepId,
}: {
  field: OwnField;
  resolvedItems: ResolvedItem[];
  onUpdate: (patch: Partial<OwnField>, coalesceKey?: string) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onToggleLock: () => void;
  isLocked: boolean;
  steps?: FormContent['steps'];
  onSetStepId?: (stepId: string | undefined) => void;
}) {
  const hasOptions = [
    'select',
    'radio',
    'checkbox_group',
    'multiselect',
    'likert',
  ].includes(field.type);
  const hasPlaceholder = ![
    'checkbox',
    'checkbox_group',
    'radio',
    'toggle',
    'rating',
    'slider',
    'likert',
    'file',
    'file_multiple',
    'address_group',
    'name_group',
    'repeater',
    'hidden',
    'section',
    'divider',
    'heading',
    'logo',
    'richtext',
  ].includes(field.type);
  const hasOptionLayout = ['radio', 'checkbox_group', 'likert'].includes(
    field.type,
  );
  const v = field.validation ?? {};

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-[#E5E9F2] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#F1EEFF] text-[#5945F5]">
            <FieldTypeIcon type={field.type} className="size-5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-[#17213D]">
              Question settings
            </div>
            <div className="text-xs text-[#75809A]">
              {friendlyTypeLabel(field.type)}
            </div>
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-[#17213D]">
            Question / label
          </Label>
          <Input
            className="h-11 border-[#E5E9F2]"
            value={field.label}
            onChange={(e) =>
              onUpdate({ label: e.target.value }, `field.${field.key}.label`)
            }
            placeholder="What do you want to ask?"
          />
        </div>

        {hasPlaceholder ? (
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-[#17213D]">
              Placeholder text
            </Label>
            <Input
              className="h-11 border-[#E5E9F2]"
              value={field.placeholder ?? ''}
              onChange={(e) =>
                onUpdate(
                  { placeholder: e.target.value },
                  `field.${field.key}.placeholder`,
                )
              }
              placeholder="Example text inside the field"
            />
          </div>
        ) : null}

        {hasOptions ? (
          <OptionsEditor
            fieldKey={field.key}
            options={field.options ?? []}
            onUpdateOptions={(next, coalesceKey) =>
              onUpdate({ options: next }, coalesceKey)
            }
          />
        ) : null}

        <div className="flex items-center justify-between rounded-xl border border-[#E5E9F2] px-3 py-3">
          <div>
            <div className="text-sm font-medium text-[#17213D]">Required</div>
            <div className="text-xs text-[#75809A]">
              People must answer this
            </div>
          </div>
          <Switch
            checked={field.required}
            onCheckedChange={(checked) => onUpdate({ required: checked })}
          />
        </div>

        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-[#17213D]">
            Help text{' '}
            <span className="font-normal text-[#75809A]">(optional)</span>
          </Label>
          <textarea
            className="min-h-20 w-full rounded-xl border border-[#E5E9F2] px-3 py-2 text-sm"
            value={field.helpText ?? ''}
            onChange={(e) =>
              onUpdate(
                { helpText: e.target.value },
                `field.${field.key}.helpText`,
              )
            }
            placeholder="Add a short hint for people filling this form"
          />
        </div>

        {steps && steps.length > 0 && onSetStepId ? (
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-[#17213D]">Step</Label>
            <select
              className="h-11 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={field.stepId ?? ''}
              onChange={(e) => onSetStepId(e.target.value || undefined)}
            >
              <option value="">Default (first step)</option>
              {steps.map((st, idx) => (
                <option key={st.id} value={st.id}>
                  {idx + 1}. {st.title}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <SimpleSection
          title="More options"
          description="Advanced settings for this question"
        >
          <div className="flex items-center justify-between rounded-lg border border-[#E5E9F2] px-3 py-2.5">
            <div>
              <div className="text-sm font-medium text-[#17213D]">
                Hide question
              </div>
              <div className="text-xs text-[#75809A]">
                Keep it in the form but don&apos;t show it
              </div>
            </div>
            <Switch
              checked={field.hidden}
              onCheckedChange={(checked) => onUpdate({ hidden: checked })}
            />
          </div>

          {hasOptionLayout ? (
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-[#17213D]">
                Choice layout
              </Label>
              <SegmentedControl
                ariaLabel="Option layout"
                value={field.optionLayout ?? 'vertical'}
                onValueChange={(v) =>
                  onUpdate({ optionLayout: v as 'vertical' | 'horizontal' })
                }
                options={[
                  { value: 'vertical', label: 'Vertical' },
                  { value: 'horizontal', label: 'Horizontal' },
                ]}
              />
            </div>
          ) : null}

          <VisibilityEditor
            resolvedItems={resolvedItems}
            value={field.visibilityCondition}
            onChange={(next) => onUpdate({ visibilityCondition: next })}
          />

          <FieldValidationControls
            fieldType={field.type}
            validation={v}
            onUpdateValidation={(next) => onUpdate({ validation: next })}
          />

          <div className="flex items-center justify-between rounded-lg border border-[#E5E9F2] px-3 py-2.5">
            <div>
              <div className="text-sm font-medium text-[#17213D]">
                Lock in child forms
              </div>
              <div className="text-xs text-[#75809A]">
                Prevent child forms from changing it
              </div>
            </div>
            <Switch checked={isLocked} onCheckedChange={onToggleLock} />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs text-[#4B587C]">
              Field ID (advanced)
            </Label>
            <Input
              className="h-9 border-[#E5E9F2] bg-slate-50 font-mono text-xs"
              value={field.key}
              disabled
              readOnly
            />
          </div>
        </SimpleSection>
      </div>

      <div className="flex gap-2 border-t border-[#E5E9F2] p-3">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onDuplicate}
        >
          <Copy className="mr-1.5 size-4" />
          Duplicate
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 text-red-600 hover:text-red-700"
          onClick={onDelete}
        >
          <Trash2 className="mr-1.5 size-4" />
          Delete
        </Button>
      </div>
    </div>
  );
}

function OwnElementProperties({
  element,
  resolvedItems,
  onUpdate,
  onDelete,
  onDuplicate,
  isLocked,
  onToggleLock,
  steps,
  onSetStepId,
  settings,
  paletteItems,
  existingFieldKeys,
  onAddFormField,
}: {
  element: LayoutElement;
  resolvedItems: ResolvedItem[];
  onUpdate: (patch: Partial<LayoutElement>, coalesceKey?: string) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  isLocked: boolean;
  onToggleLock: () => void;
  steps?: FormContent['steps'];
  onSetStepId?: (stepId: string | undefined) => void;
  settings: FormContent['settings'];
  paletteItems?: PaletteItemDef[];
  existingFieldKeys?: Set<string>;
  onAddFormField?: (item: PaletteItemDef) => void;
}) {
  const [formSectionTab, setFormSectionTab] = useState<'fields' | 'settings'>(
    'fields',
  );
  const showFormTabs =
    element.type === 'form_section' &&
    !!paletteItems &&
    !!existingFieldKeys &&
    !!onAddFormField;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-[#E5E9F2] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <FieldTypeIcon type={element.type} className="size-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#17213D]">
              {friendlyTypeLabel(element.type)}
            </div>
            <div className="text-xs text-[#75809A]">Edit this section</div>
          </div>
        </div>
        {showFormTabs ? (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-[#F4F6FA] p-1">
            <button
              type="button"
              onClick={() => setFormSectionTab('fields')}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                formSectionTab === 'fields'
                  ? 'bg-white text-[#17213D] shadow-xs'
                  : 'text-[#75809A] hover:text-[#17213D]',
              )}
            >
              Add fields
            </button>
            <button
              type="button"
              onClick={() => setFormSectionTab('settings')}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                formSectionTab === 'settings'
                  ? 'bg-white text-[#17213D] shadow-xs'
                  : 'text-[#75809A] hover:text-[#17213D]',
              )}
            >
              Section settings
            </button>
          </div>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {showFormTabs && formSectionTab === 'fields' ? (
          <EmbeddedFormFieldsSection
            paletteItems={paletteItems}
            existingFieldKeys={existingFieldKeys}
            onAddField={onAddFormField}
          />
        ) : (
          <>
            <div className="flex items-center justify-between rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] px-3 py-2.5">
              <div>
                <div className="text-sm font-medium text-[#17213D]">
                  Include on page
                </div>
                <div className="text-xs text-[#75809A]">
                  Toggle off to exclude without deleting
                </div>
              </div>
              <Switch
                checked={!element.hidden}
                onCheckedChange={(checked) => onUpdate({ hidden: !checked })}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#17213D]">
                Section label (for outline)
              </Label>
              <Input
                className="h-9 border-[#E5E9F2] text-sm"
                value={element.sectionLabel ?? ''}
                placeholder={friendlyTypeLabel(element.type)}
                onChange={(e) =>
                  onUpdate(
                    { sectionLabel: e.target.value },
                    `el.${element.id}.sectionLabel`,
                  )
                }
              />
            </div>

            {isPageSectionType(element.type) ? (
              <PageSectionProperties
                element={element}
                onChangeProps={(props, coalesceKey) =>
                  onUpdate({ props }, coalesceKey)
                }
              />
            ) : null}
            {element.type === 'heading' ? (
              <div className="space-y-1.5">
                <Label>Heading text</Label>
                <Input
                  className="h-11 border-[#E5E9F2]"
                  value={String(element.props.text ?? '')}
                  onChange={(e) =>
                    onUpdate(
                      { props: { ...element.props, text: e.target.value } },
                      `el.${element.id}.text`,
                    )
                  }
                />
              </div>
            ) : null}
            {element.type === 'section' ? (
              <>
                <div className="space-y-1.5">
                  <Label>Section title</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(element.props.title ?? '')}
                    onChange={(e) =>
                      onUpdate(
                        { props: { ...element.props, title: e.target.value } },
                        `el.${element.id}.title`,
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Description (optional)</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(element.props.description ?? '')}
                    onChange={(e) =>
                      onUpdate(
                        {
                          props: {
                            ...element.props,
                            description: e.target.value,
                          },
                        },
                        `el.${element.id}.description`,
                      )
                    }
                  />
                </div>
              </>
            ) : null}
            {element.type === 'logo' ? (
              <>
                <div className="space-y-1.5">
                  <Label>Logo image URL</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(element.props.src ?? '')}
                    onChange={(e) =>
                      onUpdate(
                        { props: { ...element.props, src: e.target.value } },
                        `el.${element.id}.src`,
                      )
                    }
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Upload logo</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    className="h-11 border-[#E5E9F2] pt-2"
                    onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const dataUrl = await readImageAsDataUrl(file);
                      onUpdate({ props: { ...element.props, src: dataUrl } });
                      e.target.value = '';
                    }}
                  />
                  {String(element.props.src ?? '').trim() ? (
                    <div className="flex items-center gap-3 rounded-lg border border-[#E5E9F2] p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={String(element.props.src)}
                        alt={String(element.props.alt ?? 'Logo preview')}
                        className="h-10 max-w-[140px] object-contain"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          onUpdate({ props: { ...element.props, src: '' } })
                        }
                      >
                        Remove
                      </Button>
                    </div>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label>Alt text</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(element.props.alt ?? '')}
                    onChange={(e) =>
                      onUpdate(
                        { props: { ...element.props, alt: e.target.value } },
                        `el.${element.id}.alt`,
                      )
                    }
                    placeholder="Company logo"
                  />
                </div>
              </>
            ) : null}
            {element.type === 'richtext' ? (
              <div className="space-y-1.5">
                <Label>Content</Label>
                <RichTextEditor
                  value={String(element.props.html ?? '')}
                  onChange={(html) =>
                    onUpdate(
                      { props: { ...element.props, html } },
                      `el.${element.id}.html`,
                    )
                  }
                />
              </div>
            ) : null}
            {element.type === 'divider' ? (
              <p className="text-sm text-[#75809A]">
                This adds a simple line to separate parts of your form.
              </p>
            ) : null}

            {steps && steps.length > 0 && onSetStepId ? (
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-[#17213D]">
                  Step
                </Label>
                <select
                  className="h-11 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
                  value={element.stepId ?? ''}
                  onChange={(e) => onSetStepId(e.target.value || undefined)}
                >
                  <option value="">Default (first step)</option>
                  {steps.map((st, idx) => (
                    <option key={st.id} value={st.id}>
                      {idx + 1}. {st.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <SimpleSection
              title="More options"
              description="Typography, colors, lock & visibility"
            >
              <SectionAppearanceControls
                elementId={element.id}
                props={element.props ?? {}}
                settings={settings}
                onChangeProps={(props, coalesceKey) =>
                  onUpdate({ props }, coalesceKey)
                }
              />
              <div className="flex items-center justify-between rounded-lg border border-[#E5E9F2] px-3 py-2.5">
                <div>
                  <div className="text-xs font-medium text-[#17213D]">
                    Lock for child pages
                  </div>
                  <div className="text-[11px] text-[#75809A]">
                    Prevent child pages from editing or excluding
                  </div>
                </div>
                <Switch checked={isLocked} onCheckedChange={onToggleLock} />
              </div>
              <VisibilityEditor
                resolvedItems={resolvedItems}
                value={element.visibilityCondition}
                onChange={(next) => onUpdate({ visibilityCondition: next })}
              />
            </SimpleSection>
          </>
        )}
      </div>
      <div className="flex gap-2 border-t border-[#E5E9F2] p-3">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onDuplicate}
        >
          <Copy className="mr-1.5 size-4" /> Duplicate
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1 text-red-600 hover:text-red-700"
          onClick={onDelete}
        >
          <Trash2 className="mr-1.5 size-4" /> Delete
        </Button>
      </div>
    </div>
  );
}

function InheritedProperties({
  item,
  resolvedItems,
  onSetOverride,
  onSetElementOverride,
  onToggleElementHidden,
  onResetInherited,
  settings,
  paletteItems,
  existingFieldKeys,
  onAddFormField,
}: {
  item: ResolvedItem;
  resolvedItems: ResolvedItem[];
  onSetOverride: (key: string, patch: Record<string, unknown>) => void;
  onSetElementOverride: (
    id: string,
    props: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  onToggleElementHidden?: (id: string, hidden: boolean) => void;
  onResetInherited: (key: string) => void;
  settings: FormContent['settings'];
  paletteItems?: PaletteItemDef[];
  existingFieldKeys?: Set<string>;
  onAddFormField?: (item: PaletteItemDef) => void;
}) {
  const [formSectionTab, setFormSectionTab] = useState<'fields' | 'settings'>(
    'fields',
  );
  const isField = item.kind === 'field';
  const type = isField ? item.field.type : item.element.type;
  const label = isField
    ? item.field.label
    : String(
        item.element.sectionLabel ??
          item.element.props.heading ??
          item.element.props.title ??
          item.element.props.text ??
          friendlyTypeLabel(item.element.type),
      );
  const id = isField ? item.field.key : item.element.id;
  const locked = isField ? item.field.locked : !!item.locked;
  const showFormTabs =
    !isField &&
    item.element.type === 'form_section' &&
    !!paletteItems &&
    !!existingFieldKeys &&
    !!onAddFormField;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-[#E5E9F2] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <FieldTypeIcon type={type} className="size-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#17213D]">{label}</div>
            <div className="text-xs text-[#75809A]">
              From parent form &middot; {friendlyTypeLabel(type)}
            </div>
          </div>
        </div>
        {showFormTabs ? (
          <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-[#F4F6FA] p-1">
            <button
              type="button"
              onClick={() => setFormSectionTab('fields')}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                formSectionTab === 'fields'
                  ? 'bg-white text-[#17213D] shadow-xs'
                  : 'text-[#75809A] hover:text-[#17213D]',
              )}
            >
              Add fields
            </button>
            <button
              type="button"
              onClick={() => setFormSectionTab('settings')}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                formSectionTab === 'settings'
                  ? 'bg-white text-[#17213D] shadow-xs'
                  : 'text-[#75809A] hover:text-[#17213D]',
              )}
            >
              Section settings
            </button>
          </div>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {locked ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
            <Lock className="mr-1 inline size-4" /> This question is locked by a
            parent form and can&apos;t be changed here.
          </div>
        ) : (
          <div className="rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] px-3 py-2 text-sm text-[#4B587C]">
            This comes from a parent form. You can make small changes here
            without affecting the parent.
          </div>
        )}

        {isField ? (
          <>
            <div className="space-y-1.5">
              <Label>Question / label</Label>
              <Input
                className="h-11 border-[#E5E9F2]"
                value={item.field.label}
                disabled={locked}
                onChange={(e) => onSetOverride(id, { label: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Placeholder text</Label>
              <Input
                className="h-11 border-[#E5E9F2]"
                value={item.field.placeholder ?? ''}
                disabled={locked}
                onChange={(e) =>
                  onSetOverride(id, { placeholder: e.target.value })
                }
              />
            </div>
            {[
              'select',
              'multiselect',
              'radio',
              'checkbox_group',
              'likert',
            ].includes(item.field.type) ? (
              <OptionsEditor
                fieldKey={item.field.key}
                options={item.field.options ?? []}
                disabled={locked}
                onUpdateOptions={(next) => onSetOverride(id, { options: next })}
              />
            ) : null}
            <div className="space-y-1.5">
              <Label>Help text (optional)</Label>
              <textarea
                className="min-h-20 w-full rounded-xl border border-[#E5E9F2] px-3 py-2 text-sm"
                value={item.field.helpText ?? ''}
                disabled={locked}
                onChange={(e) =>
                  onSetOverride(id, { helpText: e.target.value })
                }
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-[#E5E9F2] px-3 py-3">
              <div>
                <div className="text-sm font-medium text-[#17213D]">
                  Required
                </div>
                <div className="text-xs text-[#75809A]">
                  People must answer this
                </div>
              </div>
              <Switch
                checked={item.field.required}
                disabled={locked}
                onCheckedChange={(checked) =>
                  onSetOverride(id, { required: checked })
                }
              />
            </div>
            <SimpleSection title="More options" description="Advanced settings">
              <div className="flex items-center justify-between rounded-lg border border-[#E5E9F2] px-3 py-2.5">
                <div>
                  <div className="text-sm font-medium text-[#17213D]">
                    Hide question
                  </div>
                  <div className="text-xs text-[#75809A]">
                    Hide it in this child form
                  </div>
                </div>
                <Switch
                  checked={item.field.hidden}
                  disabled={locked}
                  onCheckedChange={(checked) =>
                    onSetOverride(id, { hidden: checked })
                  }
                />
              </div>
              {['radio', 'checkbox_group'].includes(item.field.type) ? (
                <div className="space-y-1.5">
                  <Label className="text-sm font-medium text-[#17213D]">
                    Choice layout
                  </Label>
                  <SegmentedControl
                    ariaLabel="Option layout"
                    value={item.field.optionLayout ?? 'vertical'}
                    onValueChange={(v) => {
                      if (!locked) {
                        onSetOverride(id, {
                          optionLayout: v as 'vertical' | 'horizontal',
                        });
                      }
                    }}
                    options={[
                      { value: 'vertical', label: 'Vertical' },
                      { value: 'horizontal', label: 'Horizontal' },
                    ]}
                  />
                </div>
              ) : null}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-[#17213D]">
                  Default value (optional)
                </Label>
                <Input
                  className="h-10 border-[#E5E9F2]"
                  value={item.field.defaultValue ?? ''}
                  disabled={locked}
                  onChange={(e) =>
                    onSetOverride(id, { defaultValue: e.target.value })
                  }
                  placeholder="Pre-filled value"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-[#17213D]">
                  Column width
                </Label>
                <SegmentedControl
                  ariaLabel="Column width"
                  value={String(item.field.colSpan ?? 1)}
                  onValueChange={(v) => {
                    if (!locked) {
                      onSetOverride(id, { colSpan: Number(v) as 1 | 2 });
                    }
                  }}
                  options={[
                    { value: '1', label: 'Half (1 col)' },
                    { value: '2', label: 'Full (2 cols)' },
                  ]}
                />
              </div>
              <FieldValidationControls
                fieldType={item.field.type}
                validation={item.field.validation}
                disabled={locked}
                onUpdateValidation={(next) =>
                  onSetOverride(id, { validation: next })
                }
              />
              <VisibilityEditor
                resolvedItems={resolvedItems}
                value={item.field.visibilityCondition}
                onChange={(next) =>
                  onSetOverride(id, { visibilityCondition: next ?? null })
                }
              />
            </SimpleSection>
          </>
        ) : showFormTabs && formSectionTab === 'fields' ? (
          <EmbeddedFormFieldsSection
            paletteItems={paletteItems}
            existingFieldKeys={existingFieldKeys}
            onAddField={onAddFormField}
          />
        ) : (
          <>
            <div className="flex items-center justify-between rounded-xl border border-[#E5E9F2] bg-[#FBFCFE] px-3 py-2.5">
              <div>
                <div className="text-sm font-medium text-[#17213D]">
                  Include on page
                </div>
                <div className="text-xs text-[#75809A]">
                  Exclude this inherited section on this page only
                </div>
              </div>
              <Switch
                checked={!item.element.hidden}
                disabled={locked}
                onCheckedChange={(checked) =>
                  onToggleElementHidden?.(id, !checked)
                }
              />
            </div>
            {isPageSectionType(item.element.type) ? (
              <PageSectionProperties
                element={item.element}
                disabled={locked}
                onChangeProps={(props, coalesceKey) =>
                  onSetElementOverride(id, props, coalesceKey)
                }
              />
            ) : null}
            {item.element.type === 'heading' ? (
              <div className="space-y-1.5">
                <Label>Heading text</Label>
                <Input
                  className="h-11 border-[#E5E9F2]"
                  value={String(item.element.props.text ?? '')}
                  onChange={(e) =>
                    onSetElementOverride(
                      id,
                      { text: e.target.value },
                      `el.${id}.text`,
                    )
                  }
                />
              </div>
            ) : null}
            {item.element.type === 'section' ? (
              <>
                <div className="space-y-1.5">
                  <Label>Section title</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(item.element.props.title ?? '')}
                    onChange={(e) =>
                      onSetElementOverride(
                        id,
                        { title: e.target.value },
                        `el.${id}.title`,
                      )
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(item.element.props.description ?? '')}
                    onChange={(e) =>
                      onSetElementOverride(
                        id,
                        { description: e.target.value },
                        `el.${id}.description`,
                      )
                    }
                  />
                </div>
              </>
            ) : null}
            {item.element.type === 'richtext' ? (
              <div className="space-y-1.5">
                <Label>Content</Label>
                <RichTextEditor
                  value={String(item.element.props.html ?? '')}
                  onChange={(html) =>
                    onSetElementOverride(id, { html }, `el.${id}.html`)
                  }
                />
              </div>
            ) : null}
            {item.element.type === 'logo' ? (
              <>
                <div className="space-y-1.5">
                  <Label>Logo image URL</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(item.element.props.src ?? '')}
                    onChange={(e) =>
                      onSetElementOverride(
                        id,
                        { src: e.target.value },
                        `el.${id}.src`,
                      )
                    }
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Upload logo</Label>
                  <Input
                    type="file"
                    accept="image/*"
                    className="h-11 border-[#E5E9F2] pt-2"
                    onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const dataUrl = await readImageAsDataUrl(file);
                      onSetElementOverride(id, { src: dataUrl });
                      e.target.value = '';
                    }}
                  />
                  {String(item.element.props.src ?? '').trim() ? (
                    <div className="flex items-center gap-3 rounded-lg border border-[#E5E9F2] p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={String(item.element.props.src)}
                        alt={String(item.element.props.alt ?? 'Logo preview')}
                        className="h-10 max-w-[140px] object-contain"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onSetElementOverride(id, { src: '' })}
                      >
                        Remove
                      </Button>
                    </div>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <Label>Alt text</Label>
                  <Input
                    className="h-11 border-[#E5E9F2]"
                    value={String(item.element.props.alt ?? '')}
                    onChange={(e) =>
                      onSetElementOverride(
                        id,
                        { alt: e.target.value },
                        `el.${id}.alt`,
                      )
                    }
                  />
                </div>
              </>
            ) : null}
            <SimpleSection
              title="More options"
              description="Typography, colors & visibility"
            >
              <SectionAppearanceControls
                elementId={id}
                props={item.element.props ?? {}}
                settings={settings}
                disabled={locked}
                onChangeProps={(props, coalesceKey) =>
                  onSetElementOverride(id, props, coalesceKey)
                }
              />
              <VisibilityEditor
                resolvedItems={resolvedItems}
                value={item.element.visibilityCondition}
                onChange={(next) =>
                  onSetElementOverride(id, {
                    visibilityCondition: next ?? null,
                  } as Record<string, unknown>)
                }
              />
            </SimpleSection>
          </>
        )}
      </div>
      <div className="border-t border-[#E5E9F2] p-3">
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => onResetInherited(id)}
          disabled={locked}
        >
          Reset to parent version
        </Button>
      </div>
    </div>
  );
}

function FormSettingsPanel({
  draft,
  onUpdateSettings,
  formName,
  familyName,
  isRoot,
  onRenameForm,
  onRenameFamily,
  onAddStep,
  onUpdateStep,
  onRemoveStep,
}: {
  draft: FormContent;
  onUpdateSettings: (
    patch: Partial<FormContent['settings']>,
    coalesceKey?: string,
  ) => void;
  formName: string;
  familyName: string;
  isRoot: boolean;
  onRenameForm: (name: string) => void;
  onRenameFamily: (name: string) => void;
  onAddStep?: () => void;
  onUpdateStep?: (
    stepId: string,
    patch: { title?: string; description?: string },
  ) => void;
  onRemoveStep?: (stepId: string) => void;
}) {
  const s = draft.settings;
  const [localFormName, setLocalFormName] = useState(formName);
  const [localFamilyName, setLocalFamilyName] = useState(familyName);
  const [editingFormName, setEditingFormName] = useState(false);
  const [editingFamilyName, setEditingFamilyName] = useState(false);

  if (!editingFormName && localFormName !== formName)
    setLocalFormName(formName);
  if (!editingFamilyName && localFamilyName !== familyName)
    setLocalFamilyName(familyName);

  const commitFormName = () => {
    setEditingFormName(false);
    const trimmed = localFormName.trim();
    if (!trimmed) {
      setLocalFormName(formName);
      return;
    }
    if (trimmed !== formName) onRenameForm(trimmed);
  };

  const commitFamilyName = () => {
    setEditingFamilyName(false);
    const trimmed = localFamilyName.trim();
    if (!trimmed) {
      setLocalFamilyName(familyName);
      return;
    }
    if (trimmed !== familyName) onRenameFamily(trimmed);
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-[#E5E9F2] px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-[#F1EEFF] text-[#5945F5]">
            <Settings2 className="size-5" />
          </div>
          <div>
            <div className="text-sm font-semibold text-[#17213D]">
              Page settings
            </div>
            <div className="text-xs text-[#75809A]">Customize your form</div>
          </div>
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
        <div className="space-y-1.5">
          <Label>Page name</Label>
          <Input
            className="h-11 border-[#E5E9F2]"
            value={localFormName}
            onChange={(e) => {
              setEditingFormName(true);
              setLocalFormName(e.target.value);
            }}
            onBlur={commitFormName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
            placeholder="Page name"
          />
          <p className="text-xs text-[#75809A]">
            This is the name shown in the dashboard and family graph.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label>Family name</Label>
          <Input
            className="h-11 border-[#E5E9F2]"
            value={localFamilyName}
            onChange={(e) => {
              setEditingFamilyName(true);
              setLocalFamilyName(e.target.value);
            }}
            onBlur={commitFamilyName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
            }}
            placeholder="Family name"
          />
          <p className="text-xs text-[#75809A]">
            {isRoot
              ? 'Family name is stored on this root page and can differ from the page name.'
              : 'Editing this updates the family name on the root page.'}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label>Public page title</Label>
          <Input
            className="h-11 border-[#E5E9F2]"
            value={s.title ?? ''}
            onChange={(e) =>
              onUpdateSettings({ title: e.target.value }, 'settings.title')
            }
            placeholder="e.g. Job Application"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Description</Label>
          <textarea
            className="min-h-24 w-full rounded-xl border border-[#E5E9F2] px-3 py-2 text-sm"
            value={s.about ?? ''}
            onChange={(e) =>
              onUpdateSettings({ about: e.target.value }, 'settings.about')
            }
            placeholder="Tell people what this page is for..."
          />
        </div>
        <div className="space-y-1.5">
          <Label>Submit button text</Label>
          <Input
            className="h-11 border-[#E5E9F2]"
            value={s.submitLabel ?? ''}
            onChange={(e) =>
              onUpdateSettings(
                { submitLabel: e.target.value },
                'settings.submitLabel',
              )
            }
            placeholder="Submit"
          />
        </div>
        <SimpleSection
          title="Theme & Animations"
          description="Brand colors and scroll animations"
          defaultOpen
        >
          <ThemeAndMotionPicker
            compact
            primaryColor={draft.settings.primaryColor || '#252b69'}
            secondaryColor={draft.settings.secondaryColor || '#10165e'}
            accentColor={draft.settings.accentColor || '#a52225'}
            animationStyle={draft.settings.animationStyle ?? 'blur-reveal'}
            onChangeColors={(colors) =>
              onUpdateSettings(colors, 'settings.theme')
            }
            onChangeAnimation={(animationStyle) =>
              onUpdateSettings({ animationStyle })
            }
          />
        </SimpleSection>

        <SimpleSection
          title="Steps (multi-step)"
          description="Define steps to show a stepper"
        >
          <div className="space-y-2">
            {(draft.steps ?? []).length === 0 ? (
              <p className="text-xs text-[#75809A]">
                No steps. Add steps to enable multi-step forms.
              </p>
            ) : (
              (draft.steps ?? []).map((step, idx) => (
                <div
                  key={step.id}
                  className="space-y-2 rounded-lg border border-[#E5E9F2] p-2"
                >
                  <div className="text-xs font-medium text-[#4B587C]">
                    Step {idx + 1}
                  </div>
                  <Input
                    className="h-9 text-sm"
                    value={step.title}
                    onChange={(e) =>
                      onUpdateStep?.(step.id, { title: e.target.value })
                    }
                    placeholder="Step title"
                  />
                  <Input
                    className="h-9 text-sm"
                    value={step.description ?? ''}
                    onChange={(e) =>
                      onUpdateStep?.(step.id, { description: e.target.value })
                    }
                    placeholder="Description (optional)"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-red-600"
                    onClick={() => onRemoveStep?.(step.id)}
                  >
                    Remove step
                  </Button>
                </div>
              ))
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              onClick={onAddStep}
            >
              + Add step
            </Button>
          </div>
        </SimpleSection>
        <SimpleSection
          title="More options"
          description="Layout and success message"
        >
          <div className="space-y-1.5">
            <Label>Desktop columns</Label>
            <SegmentedControl
              ariaLabel="Desktop columns"
              value={String(s.layoutColumns ?? 1)}
              onValueChange={(v) =>
                onUpdateSettings({ layoutColumns: Number(v) as 1 | 2 | 3 })
              }
              options={[
                { value: '1', label: '1 column' },
                { value: '2', label: '2 columns' },
                { value: '3', label: '3 columns' },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mobile columns</Label>
            <SegmentedControl
              ariaLabel="Mobile columns"
              value={String(s.mobileLayoutColumns ?? 1)}
              onValueChange={(v) =>
                onUpdateSettings({ mobileLayoutColumns: Number(v) as 1 | 2 })
              }
              options={[
                { value: '1', label: '1 column' },
                { value: '2', label: '2 columns' },
              ]}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Form width</Label>
            <select
              className="h-11 w-full rounded-xl border border-[#E5E9F2] bg-white px-3 text-sm"
              value={s.formWidth ?? 'medium'}
              onChange={(e) =>
                onUpdateSettings({
                  formWidth: e.target.value as
                    'narrow' | 'medium' | 'wide' | 'full',
                })
              }
            >
              <option value="narrow">Narrow</option>
              <option value="medium">Medium</option>
              <option value="wide">Wide</option>
              <option value="full">Full width</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Success message</Label>
            <textarea
              className="min-h-20 w-full rounded-xl border border-[#E5E9F2] px-3 py-2 text-sm"
              value={s.successMessage ?? ''}
              onChange={(e) =>
                onUpdateSettings(
                  { successMessage: e.target.value },
                  'settings.successMessage',
                )
              }
              placeholder="Thanks! We received your response."
            />
          </div>
        </SimpleSection>
      </div>
    </div>
  );
}

export function BuilderPropertiesPanel({
  form,
  draft,
  selectedItem,
  resolvedItems,
  onUpdateOwnField,
  onUpdateOwnElement,
  onSetElementOverride,
  onToggleElementHidden,
  onSetOverride,
  onResetInherited,
  onToggleLock,
  onRemoveOwn,
  onUpdateSettings,
  onClose,
  onDuplicateSelected,
  onAddStep,
  onUpdateStep,
  onRemoveStep,
  onSetItemStepId,
  formName,
  familyName,
  isRoot,
  onRenameForm,
  onRenameFamily,
  paletteItems,
  existingFieldKeys,
  onAddFormField,
}: {
  form: FormRecord;
  draft: FormContent;
  selectedItem: ResolvedItem | null;
  resolvedItems: ResolvedItem[];
  onUpdateOwnField: (
    key: string,
    patch: Partial<OwnField>,
    coalesceKey?: string,
  ) => void;
  onUpdateOwnElement: (
    id: string,
    patch: Partial<LayoutElement>,
    coalesceKey?: string,
  ) => void;
  onSetElementOverride: (
    id: string,
    props: Record<string, unknown>,
    coalesceKey?: string,
  ) => void;
  onToggleElementHidden?: (id: string, hidden: boolean) => void;
  onSetOverride: (key: string, patch: Record<string, unknown>) => void;
  onResetInherited: (key: string) => void;
  onToggleLock: (keyOrId: string) => void;
  onRemoveOwn: (id: string, kind: 'field' | 'element') => void;
  onUpdateSettings: (
    patch: Partial<FormContent['settings']>,
    coalesceKey?: string,
  ) => void;
  onClose: () => void;
  onDuplicateSelected: () => void;
  onAddStep?: () => void;
  onUpdateStep?: (
    stepId: string,
    patch: { title?: string; description?: string },
  ) => void;
  onRemoveStep?: (stepId: string) => void;
  onSetItemStepId?: (
    itemId: string,
    kind: 'field' | 'element',
    stepId: string | undefined,
  ) => void;
  formName: string;
  familyName: string;
  isRoot: boolean;
  onRenameForm: (name: string) => void;
  onRenameFamily: (name: string) => void;
  paletteItems?: PaletteItemDef[];
  existingFieldKeys?: Set<string>;
  onAddFormField?: (item: PaletteItemDef) => void;
}) {
  const isOwn = selectedItem
    ? selectedItem.kind === 'field'
      ? selectedItem.field.sourceFormId === form.id &&
        selectedItem.field.origin === 'own'
      : selectedItem.sourceFormId === form.id && selectedItem.origin === 'own'
    : false;

  return (
    <aside className="dark:border-border dark:bg-card flex h-full min-h-0 flex-col rounded-xl border border-[#E5E9F2] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-center justify-between border-b border-[#E5E9F2] px-4 py-3">
        <h2 className="text-[15px] font-semibold text-[#17213D]">
          {selectedItem ? 'Edit selected' : 'Page settings'}
        </h2>
        <button
          type="button"
          className="rounded-md p-1 text-[#75809A] hover:bg-slate-100"
          aria-label="Close properties"
          onClick={onClose}
        >
          <X className="size-4" />
        </button>
      </div>

      {!selectedItem ? (
        <FormSettingsPanel
          draft={draft}
          onUpdateSettings={onUpdateSettings}
          formName={formName}
          familyName={familyName}
          isRoot={isRoot}
          onRenameForm={onRenameForm}
          onRenameFamily={onRenameFamily}
          onAddStep={onAddStep}
          onUpdateStep={onUpdateStep}
          onRemoveStep={onRemoveStep}
        />
      ) : isOwn && selectedItem.kind === 'field' ? (
        <OwnFieldProperties
          field={
            draft.ownFields.find((f) => f.key === selectedItem.field.key) ??
            (selectedItem.field as unknown as OwnField)
          }
          resolvedItems={resolvedItems}
          onUpdate={(patch, coalesceKey) =>
            onUpdateOwnField(selectedItem.field.key, patch, coalesceKey)
          }
          onDelete={() => onRemoveOwn(selectedItem.field.key, 'field')}
          onDuplicate={onDuplicateSelected}
          onToggleLock={() => onToggleLock(selectedItem.field.key)}
          isLocked={!!draft.locks?.includes(selectedItem.field.key)}
          steps={draft.steps}
          onSetStepId={(stepId) =>
            onSetItemStepId?.(selectedItem.field.key, 'field', stepId)
          }
        />
      ) : isOwn && selectedItem.kind === 'element' ? (
        <OwnElementProperties
          element={
            draft.elements.find((e) => e.id === selectedItem.element.id) ??
            selectedItem.element
          }
          resolvedItems={resolvedItems}
          onUpdate={(patch, coalesceKey) =>
            onUpdateOwnElement(selectedItem.element.id, patch, coalesceKey)
          }
          onDelete={() => onRemoveOwn(selectedItem.element.id, 'element')}
          onDuplicate={onDuplicateSelected}
          isLocked={!!draft.locks?.includes(selectedItem.element.id)}
          onToggleLock={() => onToggleLock(selectedItem.element.id)}
          steps={draft.steps}
          onSetStepId={(stepId) =>
            onSetItemStepId?.(selectedItem.element.id, 'element', stepId)
          }
          settings={draft.settings}
          paletteItems={paletteItems}
          existingFieldKeys={existingFieldKeys}
          onAddFormField={onAddFormField}
        />
      ) : (
        <InheritedProperties
          item={selectedItem}
          resolvedItems={resolvedItems}
          onSetOverride={onSetOverride}
          onSetElementOverride={onSetElementOverride}
          onToggleElementHidden={onToggleElementHidden}
          onResetInherited={onResetInherited}
          settings={draft.settings}
          paletteItems={paletteItems}
          existingFieldKeys={existingFieldKeys}
          onAddFormField={onAddFormField}
        />
      )}
    </aside>
  );
}
