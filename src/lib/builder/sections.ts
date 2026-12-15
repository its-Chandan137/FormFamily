import type { ElementType, PageSectionType } from '@/types';

export interface SectionMeta {
  type: ElementType;
  label: string;
  description: string;
  category: 'page_section' | 'basic_element';
  defaultProps: Record<string, unknown>;
}

const PAGE_SECTION_TYPES = new Set<string>([
  'page_header',
  'hero_banner',
  'sticky_nav',
  'banner_cta',
  'split_feature',
  'testimonial',
  'icon_pillars',
  'stats_grid',
  'logo_strip',
  'content_columns',
  'accordion',
  'form_section',
  'trust_donate',
  'site_footer',
]);

export function isPageSectionType(
  type: ElementType | string,
): type is PageSectionType {
  return PAGE_SECTION_TYPES.has(type);
}

export const SECTION_REGISTRY: Record<ElementType, SectionMeta> = {
  page_header: {
    type: 'page_header',
    label: 'Brand Header',
    description: 'Top logo bar with subtle gradient and optional CTA',
    category: 'page_section',
    defaultProps: {
      logoUrl: '',
      brandName: '',
      tagline: '',
      backgroundStyle: 'light-gradient',
      height: 'medium',
      ctaLabel: '',
      ctaHref: '#apply',
    },
  },
  hero_banner: {
    type: 'hero_banner',
    label: 'Hero Banner',
    description: 'Full-width hero with crest, headline, copy & primary CTA',
    category: 'page_section',
    defaultProps: {
      badgeUrl: '',
      badgeText: '',
      heading: '',
      body: '',
      ctaLabel: '',
      ctaHref: '#apply',
      backgroundImageUrl: '',
      overlayColor: '#252b69',
      overlayOpacity: 0.82,
      textAlign: 'center',
    },
  },
  sticky_nav: {
    type: 'sticky_nav',
    label: 'Sticky Sub-Nav',
    description: 'Sticky anchor bar with jump-link CTA buttons',
    category: 'page_section',
    defaultProps: {
      backgroundColor: '#10165e',
      sticky: true,
      links: [],
    },
  },
  banner_cta: {
    type: 'banner_cta',
    label: 'Banner / Divider',
    description:
      'Centered statement banner or section divider with optional CTA',
    category: 'page_section',
    defaultProps: {
      anchorId: '',
      heading: '',
      subtitle: '',
      body: '',
      ctaLabel: '',
      ctaHref: '#apply',
      tone: 'light',
      backgroundColor: '#f3f4f6',
      backgroundImageUrl: '',
      overlayOpacity: 0.8,
    },
  },
  split_feature: {
    type: 'split_feature',
    label: 'Split Feature',
    description:
      '50/50 image + eyebrow badge, bullets or feature blocks, & CTAs',
    category: 'page_section',
    defaultProps: {
      anchorId: '',
      imagePosition: 'left',
      imageUrl: '',
      imageAlt: '',
      eyebrow: '',
      heading: '',
      leadText: '',
      bullets: [],
      features: [],
      closingNote: '',
      buttons: [],
    },
  },
  testimonial: {
    type: 'testimonial',
    label: 'Testimonial',
    description: 'Featured quote with attribution and side photo',
    category: 'page_section',
    defaultProps: {
      eyebrowHeading: '',
      eyebrowSubtitle: '',
      quote: '',
      attribution: '',
      imageUrl: '',
      imageAlt: '',
      backgroundStyle: 'blue-gradient',
    },
  },
  icon_pillars: {
    type: 'icon_pillars',
    label: 'Icon Pillars',
    description: '3-column benefit highlights over a banner background',
    category: 'page_section',
    defaultProps: {
      heading: '',
      subtitle: '',
      backgroundImageUrl: '',
      overlayColor: '#252b69',
      overlayOpacity: 0.72,
      pillars: [
        { icon: 'clock', title: '', description: '' },
        { icon: 'heart', title: '', description: '' },
        { icon: 'dollar', title: '', description: '' },
      ],
    },
  },
  stats_grid: {
    type: 'stats_grid',
    label: 'Stats & Results',
    description: '4-column proof-point row with intro card & metric cards',
    category: 'page_section',
    defaultProps: {
      introTitle: '',
      introBody: '',
      introFootnote: '',
      introColor: '#252b69',
      stats: [
        { icon: 'award', value: '', description: '' },
        { icon: 'chart', value: '', description: '' },
        { icon: 'dollar', value: '', description: '' },
      ],
    },
  },
  logo_strip: {
    type: 'logo_strip',
    label: 'Sponsors / Logos',
    description: 'Partner & sponsor recognition strip',
    category: 'page_section',
    defaultProps: {
      heading: '',
      subtitle: '',
      logos: [],
    },
  },
  content_columns: {
    type: 'content_columns',
    label: '2-Column Content',
    description: 'Side-by-side rich stats, risks, or comparison columns',
    category: 'page_section',
    defaultProps: {
      anchorId: '',
      tone: 'dark',
      backgroundColor: '#252b69',
      columns: [
        {
          heading: '',
          blocks: [{ subheading: '', text: '', bullets: [] }],
          footnote: '',
        },
        {
          heading: '',
          blocks: [{ subheading: '', text: '', bullets: [] }],
          footnote: '',
        },
      ],
    },
  },
  accordion: {
    type: 'accordion',
    label: 'Services / FAQ Accordion',
    description: 'Expandable accordion items on dark or light background',
    category: 'page_section',
    defaultProps: {
      anchorId: '',
      heading: '',
      tone: 'dark',
      backgroundColor: '#252b69',
      items: [],
    },
  },
  form_section: {
    type: 'form_section',
    label: 'Embedded Form Section',
    description:
      'Renders the page’s interactive form fields, intro & disclaimer',
    category: 'page_section',
    defaultProps: {
      anchorId: 'apply',
      heading: '',
      urgencyNote: '',
      subheading: '',
      introText: '',
      disclaimerText: '',
      contactEmail: '',
      submitLabel: 'Submit',
    },
  },
  trust_donate: {
    type: 'trust_donate',
    label: 'Donate & Trust Badges',
    description: 'Non-profit donation CTA with charity rating badges',
    category: 'page_section',
    defaultProps: {
      heading: '',
      subtext: '',
      ctaLabel: '',
      ctaHref: '#donate',
      backgroundImageUrl: '',
      overlayColor: '#414042',
      overlayOpacity: 0.45,
      badges: [],
    },
  },
  site_footer: {
    type: 'site_footer',
    label: 'Site Footer',
    description: 'Dark footer with contact info, links, social & newsletter',
    category: 'page_section',
    defaultProps: {
      brandName: '',
      logoUrl: '',
      addressLines: [],
      links: [],
      newsletterHeading: '',
      showNewsletter: true,
      copyrightText: '',
    },
  },
  logo: {
    type: 'logo',
    label: 'Logo',
    description: 'Brand logo image',
    category: 'basic_element',
    defaultProps: { src: '', alt: 'Brand logo' },
  },
  heading: {
    type: 'heading',
    label: 'Heading',
    description: 'Section heading text',
    category: 'basic_element',
    defaultProps: { text: '' },
  },
  richtext: {
    type: 'richtext',
    label: 'Rich Text',
    description: 'Formatted paragraph content',
    category: 'basic_element',
    defaultProps: { html: '' },
  },
  divider: {
    type: 'divider',
    label: 'Divider',
    description: 'Horizontal rule separator',
    category: 'basic_element',
    defaultProps: {},
  },
  section: {
    type: 'section',
    label: 'Section Break',
    description: 'Titled group divider',
    category: 'basic_element',
    defaultProps: { title: '', description: '' },
  },
};

export function getDefaultElementProps(
  type: ElementType,
): Record<string, unknown> {
  const meta = SECTION_REGISTRY[type];
  return JSON.parse(JSON.stringify(meta?.defaultProps ?? {})) as Record<
    string,
    unknown
  >;
}

export function getElementDisplayLabel(
  type: ElementType,
  props?: Record<string, unknown>,
  sectionLabel?: string,
): string {
  if (sectionLabel && sectionLabel.trim()) return sectionLabel.trim();
  const p = props ?? {};
  if (typeof p.heading === 'string' && p.heading.trim())
    return p.heading.trim();
  if (typeof p.title === 'string' && p.title.trim()) return p.title.trim();
  if (typeof p.text === 'string' && p.text.trim()) return p.text.trim();
  if (typeof p.brandName === 'string' && p.brandName.trim()) {
    return `${SECTION_REGISTRY[type]?.label ?? type} (${p.brandName.trim()})`;
  }
  return SECTION_REGISTRY[type]?.label ?? type;
}
