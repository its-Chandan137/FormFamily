import type {
  FieldOverride,
  OwnField,
  ResolvedField,
  VisibilityCondition,
} from './field';

export type PageSectionType =
  | 'page_header'
  | 'hero_banner'
  | 'sticky_nav'
  | 'banner_cta'
  | 'split_feature'
  | 'testimonial'
  | 'icon_pillars'
  | 'stats_grid'
  | 'process_steps'
  | 'service_cards'
  | 'contact_split'
  | 'logo_strip'
  | 'content_columns'
  | 'accordion'
  | 'form_section'
  | 'trust_donate'
  | 'site_footer';

export type ElementType =
  'logo' | 'heading' | 'richtext' | 'divider' | 'section' | PageSectionType;

export type SectionCategory = 'header' | 'body' | 'embedded_form' | 'footer';

export interface FreeformBlock {
  id: string;
  kind: 'text' | 'image' | 'button';
  /** Percentage from left (0-95) within the section canvas */
  x: number;
  /** Pixels from top within the section canvas */
  y: number;
  /** Width in pixels */
  width: number;
  /** Optional height in pixels (used when resized) */
  height?: number;
  /** Layer order */
  zIndex?: number;
  /** Rich HTML content for text blocks */
  html?: string;
  /** Image source URL or data URL for image blocks */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional click-through link URL for image blocks */
  linkUrl?: string;
  objectFit?: 'contain' | 'cover' | 'fill';
  borderRadius?: number;
  shadow?: boolean;
  backgroundColor?: string;
  padding?: number;
  /** Button label, link & text color for button blocks */
  label?: string;
  href?: string;
  textColor?: string;
}

export interface LayoutElement {
  id: string;
  type: ElementType;
  props: Record<string, unknown>;
  /** `null` = end of form/page, `START_ANCHOR` ('__start__') = top */
  insertAfter: string | null;
  /** When true, this section/element is excluded from the rendered page. */
  hidden?: boolean;
  /** Optional human-friendly label shown in the page outline & builder. */
  sectionLabel?: string;
  visibilityCondition?: VisibilityCondition;
  /** Optional step id when form uses multi-step layout. */
  stepId?: string;
}

export interface FormStep {
  id: string;
  title: string;
  description?: string;
}

export type AnimationStyle =
  'none' | 'fade-up' | 'blur-reveal' | 'luxury-scale' | 'slide-stagger';

export interface FormSettings {
  logoUrl?: string;
  companyName?: string;
  title?: string;
  about?: string;
  submitLabel?: string;
  successMessage?: string;
  /** Per-form layout only; not inherited by children. */
  layoutColumns?: 1 | 2 | 3;
  /** Per-form mobile layout only; not inherited by children. */
  mobileLayoutColumns?: 1 | 2;
  /** Per-form width only; not inherited by children. */
  formWidth?: 'narrow' | 'medium' | 'wide' | 'full';
  /** Page theme & branding settings. */
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  fontFamily?: 'inter' | 'exo' | 'system';
  pageMode?: 'page' | 'form';
  /** Entrance animation preset for rendered page sections. */
  animationStyle?: AnimationStyle;
}

export interface FormContent {
  settings: Partial<FormSettings>;
  ownFields: OwnField[];
  elements: LayoutElement[];
  overrides: Record<string, FieldOverride>;
  locks: string[];
  /**
   * Child position overrides for inherited items (field key or element id).
   * When present, the inherited item is repositioned at this anchor during
   * resolution for this form level. Absent = keep inherited position.
   */
  positionOverrides?: Record<string, string | null>;
  /** Child prop & visibility overrides for inherited layout elements, keyed by element id. */
  elementOverrides?: Record<
    string,
    { props?: Record<string, unknown>; hidden?: boolean; sectionLabel?: string }
  >;
  /** Optional multi-step configuration. If absent, form is single-step. */
  steps?: FormStep[];
}

export type VersionStatus = 'draft' | 'published';

export type ResolvedItem =
  | { kind: 'field'; field: ResolvedField }
  | {
      kind: 'element';
      element: LayoutElement;
      origin: 'inherited' | 'own';
      sourceFormId: string;
      locked?: boolean;
      lockedByFormId?: string;
    };

export interface ResolvedForm {
  formId: string;
  settings: FormSettings;
  items: ResolvedItem[];
  steps?: FormStep[];
}

export interface Form {
  id: string;
  orgId: string;
  parentFormId: string | null;
  name: string;
  /** Display name for the family. Stored on the root form; falls back to root name. */
  familyName?: string | null;
  slug: string;
  publishedVersionId: string | null;
}

export interface FormVersion {
  id: string;
  formId: string;
  versionNumber: number;
  status: VersionStatus;
  content: FormContent;
  resolvedSnapshot: ResolvedForm | null;
  publishedAt: Date | string | null;
}

export type DeletedItemResolution = 'keep_deleted' | 'restore_and_update';

/** Part 2 in-memory/store form record. */
export interface FormRecord extends Form {
  versions: FormVersion[];
  /** Current editable draft content (unpublished changes). */
  draft: FormContent | null;
  /** Pending publish propagation choice saved with draft (UI convenience). */
  pendingPropagation?: {
    propagateToDescendants: boolean;
    selectedFormIds: string[];
    deletedItemResolutions?: Record<
      string,
      Record<string, DeletedItemResolution>
    >;
  } | null;
  /**
   * Pinned ancestor published versions for stable inheritance resolution.
   * Existing children keep their pins; new children get pins at creation time.
   */
  ancestorVersionPins?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}
