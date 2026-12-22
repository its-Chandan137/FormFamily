import type { ElementType, PageSectionType, SectionCategory } from '@/types';

export interface SectionCategoryMeta {
  id: SectionCategory;
  label: string;
  description: string;
  defaultType: ElementType;
}

export const SECTION_CATEGORIES: SectionCategoryMeta[] = [
  {
    id: 'header',
    label: 'Header',
    description: 'Top brand logo, navigation & optional CTA',
    defaultType: 'page_header',
  },
  {
    id: 'body',
    label: 'Body',
    description:
      'All-editable section: write like Word, add movable pictures, or switch to any preset',
    defaultType: 'section',
  },
  {
    id: 'embedded_form',
    label: 'Embedded Form',
    description: 'Interactive form fields & submit button',
    defaultType: 'form_section',
  },
  {
    id: 'footer',
    label: 'Footer',
    description: 'Bottom contact info, links & copyright',
    defaultType: 'site_footer',
  },
];

export const BODY_SECTION_PRESETS: Array<{
  type: ElementType;
  label: string;
  description: string;
}> = [
  {
    type: 'section',
    label: 'Freeform (MS Word & Objects)',
    description:
      'Write & format text, add movable/resizable pictures & text boxes',
  },
  {
    type: 'hero_banner',
    label: 'Hero Banner',
    description: 'Full-width hero with badge, headline, copy & primary CTA',
  },
  {
    type: 'split_feature',
    label: 'Split Feature',
    description: '50/50 image + eyebrow, bullets & CTAs',
  },
  {
    type: 'testimonial',
    label: 'Testimonial',
    description: 'Featured quote with attribution and side photo',
  },
  {
    type: 'logo_strip',
    label: 'Sponsors / Logos',
    description: 'Partner & sponsor recognition strip',
  },
  {
    type: 'icon_pillars',
    label: 'Icon Pillars',
    description: '3-column benefit highlights over a banner background',
  },
  {
    type: 'stats_grid',
    label: 'Stats & Results',
    description: '4-column proof-point row with intro card & metric cards',
  },
  {
    type: 'process_steps',
    label: '4-Step Process / Timeline',
    description:
      'Numbered step cards (01–04) with icons, titles & descriptions',
  },
  {
    type: 'service_cards',
    label: 'Services / Feature Cards',
    description:
      '2 or 3-column card grid with icons & per-card Read More links',
  },
  {
    type: 'contact_split',
    label: 'Split Contact & Support',
    description: 'Background photo with dark info card & frosted CTA card',
  },
  {
    type: 'content_columns',
    label: '2-Column Content',
    description: 'Side-by-side rich columns',
  },
  {
    type: 'accordion',
    label: 'Services / FAQ Accordion',
    description: 'Expandable accordion items',
  },
  {
    type: 'banner_cta',
    label: 'Banner / Divider',
    description: 'Centered statement banner or divider with optional CTA',
  },
  {
    type: 'sticky_nav',
    label: 'Sticky Sub-Nav',
    description: 'Sticky anchor bar with jump-link CTA buttons',
  },
  {
    type: 'trust_donate',
    label: 'Donate & Trust Badges',
    description: 'Donation CTA with trust badges',
  },
];

export function getCategoryForElementType(type: ElementType): SectionCategory {
  if (type === 'page_header') return 'header';
  if (type === 'site_footer') return 'footer';
  if (type === 'form_section') return 'embedded_form';
  return 'body';
}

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
  'process_steps',
  'service_cards',
  'contact_split',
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
      brandName: 'Your Brand Name',
      tagline: 'Optional tagline or subtitle',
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
      heading: 'Hero Headline Goes Here',
      body: 'Add a compelling subheadline or description for your visitors.',
      ctaLabel: 'Apply Now',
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
      links: [
        { label: 'Overview', href: '#overview' },
        { label: 'Apply Now', href: '#apply' },
      ],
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
      heading: 'Statement Banner Heading',
      subtitle: 'Optional supporting message or callout.',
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
      eyebrow: 'FEATURED',
      heading: 'Feature Section Heading',
      leadText: 'Describe your key benefits or program details here.',
      bullets: ['Key benefit or highlight one', 'Key benefit or highlight two'],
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
      eyebrowHeading: 'What People Say',
      eyebrowSubtitle: '',
      quote:
        'This program completely transformed our experience. Highly recommended!',
      attribution: 'Name, Role / Organization',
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
        {
          icon: 'clock',
          title: 'SAVES TIME',
          description: 'Describe this benefit.',
        },
        {
          icon: 'heart',
          title: 'REDUCES STRESS',
          description: 'Describe this benefit.',
        },
        {
          icon: 'dollar',
          title: 'SAVES MONEY',
          description: 'Describe this benefit.',
        },
      ],
    },
  },
  stats_grid: {
    type: 'stats_grid',
    label: 'Stats & Results',
    description: '4-column proof-point row with intro card & metric cards',
    category: 'page_section',
    defaultProps: {
      introTitle: 'TANGIBLE RESULTS',
      introBody: 'Key metrics from our program.',
      introFootnote: '',
      introColor: '#252b69',
      stats: [
        { icon: 'award', value: '96%', description: 'Top choice acceptance' },
        { icon: 'chart', value: '100%', description: 'Family satisfaction' },
        { icon: 'dollar', value: '$20k+', description: 'Average aid awarded' },
      ],
    },
  },
  process_steps: {
    type: 'process_steps',
    label: '4-Step Process / Timeline',
    description:
      'Numbered step cards (01–04) with icons, titles & descriptions',
    category: 'page_section',
    defaultProps: {
      eyebrow: 'OUR PROCESS',
      heading: 'Our Simple 4-Step Process',
      subtitle: 'Clear milestones from discovery to launch.',
      steps: [
        {
          number: '01',
          color: '#0ABBBC',
          icon: 'check',
          title: 'Research & Planning',
          description: 'We understand goals and create a clear roadmap.',
        },
        {
          number: '02',
          color: '#089FD1',
          icon: 'code',
          title: 'Design & Prototype',
          description: 'We craft user-friendly layouts and wireframes.',
        },
        {
          number: '03',
          color: '#1A73E8',
          icon: 'settings',
          title: 'Develop & Build',
          description: 'We code secure, scalable, high-performance solutions.',
        },
        {
          number: '04',
          color: '#F0A202',
          icon: 'zap',
          title: 'Test & Launch',
          description:
            'We ensure quality, deploy, and provide ongoing support.',
        },
      ],
    },
  },
  service_cards: {
    type: 'service_cards',
    label: 'Services / Feature Cards',
    description:
      '2 or 3-column card grid with icons & per-card Read More links',
    category: 'page_section',
    defaultProps: {
      eyebrow: 'OUR SERVICES',
      heading: 'End-to-End Solutions for Growing Businesses',
      subtitle: 'A complete suite of services designed to help you scale.',
      columns: 3,
      tone: 'light',
      ctaLabel: 'View All Services',
      ctaHref: '#apply',
      cards: [
        {
          icon: 'check',
          iconUrl: '',
          title: 'Quality Assurance',
          description: 'Manual and automated testing to ship with confidence.',
          linkLabel: 'Read More →',
          linkHref: '#apply',
        },
        {
          icon: 'zap',
          iconUrl: '',
          title: 'AI & Automation',
          description: 'Custom AI workflows that solve real business problems.',
          linkLabel: 'Read More →',
          linkHref: '#apply',
        },
        {
          icon: 'globe',
          iconUrl: '',
          title: 'Cloud & Web Platforms',
          description:
            'Scalable, secure architecture built for long-term growth.',
          linkLabel: 'Read More →',
          linkHref: '#apply',
        },
      ],
    },
  },
  contact_split: {
    type: 'contact_split',
    label: 'Split Contact & Support',
    description: 'Background photo with dark info card & frosted CTA card',
    category: 'page_section',
    defaultProps: {
      anchorId: 'contact',
      backgroundImageUrl: '',
      overlayColor: '#0A1623',
      overlayOpacity: 0.45,
      leftEyebrow: 'CUSTOMER SUPPORT',
      leftHeading: 'Your Solution Starts with Our Team',
      leftBody:
        'Our dedicated support team is ready to help with quick, reliable, and personalized solutions.',
      leftContactItems: ['+1 614 622 1576', 'info@example.com'],
      rightHeading: 'Get Your Free Expert Consultation',
      rightBody:
        'Share a few details about your goals and we will follow up within one business day.',
      ctaLabel: 'Start Consultation',
      ctaHref: '#apply',
    },
  },
  logo_strip: {
    type: 'logo_strip',
    label: 'Sponsors / Logos',
    description: 'Partner & sponsor recognition strip',
    category: 'page_section',
    defaultProps: {
      heading: 'PROUD SPONSORS',
      subtitle: 'Proudly supported by these organizations.',
      logos: [
        { name: 'Partner 1', imageUrl: '' },
        { name: 'Partner 2', imageUrl: '' },
      ],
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
          heading: 'Column 1 Heading',
          blocks: [
            {
              subheading: '',
              text: 'Add column details or comparison points here.',
              bullets: [],
            },
          ],
          footnote: '',
        },
        {
          heading: 'Column 2 Heading',
          blocks: [
            {
              subheading: '',
              text: 'Add column details or comparison points here.',
              bullets: [],
            },
          ],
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
      heading: 'FREQUENTLY ASKED QUESTIONS',
      tone: 'dark',
      backgroundColor: '#252b69',
      items: [
        {
          title: 'Question 1',
          intro: 'Answer goes here...',
          bullets: [],
        },
      ],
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
      heading: 'Application / Contact Form',
      urgencyNote: '',
      subheading: '',
      introText: 'Fill out the form below and we will get back to you soon.',
      disclaimerText: 'Optional privacy or disclaimer note below form.',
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
      heading: 'SUPPORT OUR MISSION',
      subtext: '100% OF CONTRIBUTIONS GO DIRECTLY TO FAMILIES.',
      ctaLabel: 'Donate Now',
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
      brandName: 'Your Organization',
      logoUrl: '',
      addressLines: ['123 Main Street', 'City, State 12345'],
      links: [
        { label: 'About', href: '#overview' },
        { label: 'Apply', href: '#apply' },
      ],
      newsletterHeading: 'JOIN OUR MISSION',
      showNewsletter: true,
      copyrightText: '© 2026 All rights reserved.',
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
    label: 'Body Section',
    description: 'All-editable MS Word & object section',
    category: 'basic_element',
    defaultProps: {
      title: '',
      description: '',
      html: '<p>Click here to start typing, or add pictures &amp; movable text boxes...</p>',
      freeformBlocks: [],
    },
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
