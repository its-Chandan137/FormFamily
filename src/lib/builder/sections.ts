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
      brandName: 'Brand Name',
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
      heading: 'CALLING ALL FAMILIES TO TAKE THE NEXT STEP',
      body: 'Introduce your flagship program or offer with a clear value proposition and direct call to action.',
      ctaLabel: 'GET STARTED',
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
        { label: 'CHALLENGES & RISKS', href: '#challenges' },
        { label: 'PROGRAM OVERVIEW', href: '#overview' },
        { label: 'GET STARTED', href: '#apply' },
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
      heading: 'PROVEN RESULTS. HAPPY PARENTS. SUCCESSFUL STUDENTS.',
      subtitle: '',
      body: 'Add a concise mission statement or section introduction here.',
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
      imageAlt: 'Program highlights',
      eyebrow: 'QUICK FACTS',
      heading: 'PROGRAM OVERVIEW',
      leadText: '',
      bullets: [
        'Step-by-step guided roadmap tailored to your goals.',
        'Unlimited access to dedicated advisors.',
        'Proven track record of measurable outcomes.',
      ],
      features: [],
      closingNote: '',
      buttons: [
        {
          label: 'LEARN MORE',
          href: '#overview',
          style: 'primary',
          videoUrl: '',
        },
      ],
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
      quote:
        'THE CONSTANT SUPPORT WE RECEIVED ALLOWED US TO SUCCEED BEYOND WHAT WE EVER IMAGINED.',
      attribution: 'Alex M. (Parent)',
      imageUrl: '',
      imageAlt: 'Community member',
      backgroundStyle: 'blue-gradient',
    },
  },
  icon_pillars: {
    type: 'icon_pillars',
    label: 'Icon Pillars',
    description: '3-column benefit highlights over a banner background',
    category: 'page_section',
    defaultProps: {
      heading: 'OUR PROVEN APPROACH FOCUSES ON LONG-TERM SUCCESS',
      subtitle: 'Built to save time, reduce stress, and maximize outcomes.',
      backgroundImageUrl: '',
      overlayColor: '#252b69',
      overlayOpacity: 0.72,
      pillars: [
        { icon: 'clock', title: 'SAVES TIME', description: '' },
        { icon: 'heart', title: 'REDUCES STRESS', description: '' },
        { icon: 'dollar', title: 'SAVES MONEY', description: '' },
      ],
    },
  },
  stats_grid: {
    type: 'stats_grid',
    label: 'Stats & Results',
    description: '4-column proof-point row with intro card & metric cards',
    category: 'page_section',
    defaultProps: {
      introTitle: 'PROVEN PROGRAM = TANGIBLE RESULTS',
      introBody: 'Over the past five years, our results show:',
      introFootnote: '*Results based on verified participant surveys.',
      introColor: '#252b69',
      stats: [
        {
          icon: 'award',
          value: '96%',
          description: 'achieved their top 2 goals.',
        },
        {
          icon: 'chart',
          value: '100%',
          description: 'reported saving time and reducing stress.',
        },
        {
          icon: 'dollar',
          value: '$23,196',
          description: 'average annual value awarded per participant.',
        },
      ],
    },
  },
  logo_strip: {
    type: 'logo_strip',
    label: 'Sponsors / Logos',
    description: 'Partner & sponsor recognition strip',
    category: 'page_section',
    defaultProps: {
      heading: 'PROUD SPONSORS',
      subtitle: 'Provided free of charge thanks to our grateful partners.',
      logos: [
        { name: 'Partner One', imageUrl: '', href: '' },
        { name: 'Partner Two', imageUrl: '', href: '' },
        { name: 'Partner Three', imageUrl: '', href: '' },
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
          heading: 'KEY CHALLENGES',
          blocks: [
            {
              subheading: '',
              text: 'Highlight key challenges, data points, or cost comparisons here.',
              bullets: ['First key insight', 'Second key insight'],
            },
          ],
          footnote: '',
        },
        {
          heading: 'WHY IT MATTERS',
          blocks: [
            {
              subheading: '',
              text: 'Explain the impact and why taking action early makes all the difference.',
              bullets: ['Supporting evidence point'],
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
      heading: '',
      tone: 'dark',
      backgroundColor: '#252b69',
      items: [
        {
          title: 'UNLIMITED GUIDANCE & SUPPORT',
          intro: 'Comprehensive one-on-one support throughout every milestone.',
          bullets: [
            'Personalized roadmap and milestone tracking',
            'Direct advisor access via email, phone, or chat',
          ],
        },
        {
          title: 'STRATEGIC PLANNING & PREP',
          intro: 'Structured preparation tools and expert reviews.',
          bullets: ['Application & submission reviews', 'Practice resources'],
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
      heading: "LET'S GET STARTED",
      urgencyNote: '(Apply soon: space fills up quickly so don’t delay.)',
      subheading: 'Priority Enrollment',
      introText:
        'Complete the form below and click submit to receive your next steps.',
      disclaimerText:
        'This enrollment page is intended solely for eligible participants.',
      contactEmail: 'apply@example.org',
      submitLabel: 'Submit',
    },
  },
  trust_donate: {
    type: 'trust_donate',
    label: 'Donate & Trust Badges',
    description: 'Non-profit donation CTA with charity rating badges',
    category: 'page_section',
    defaultProps: {
      heading: 'SHOW YOUR SUPPORT',
      subtext: '501(c)(3) TAX-EXEMPT NON-PROFIT ORGANIZATION.',
      ctaLabel: 'DONATE NOW',
      ctaHref: '#donate',
      backgroundImageUrl: '',
      overlayColor: '#414042',
      overlayOpacity: 0.45,
      badges: [
        { label: 'Platinum Transparency', imageUrl: '', href: '' },
        { label: '4-Star Charity', imageUrl: '', href: '' },
      ],
    },
  },
  site_footer: {
    type: 'site_footer',
    label: 'Site Footer',
    description: 'Dark footer with contact info, links, social & newsletter',
    category: 'page_section',
    defaultProps: {
      brandName: 'Gratitude Initiative',
      logoUrl: '',
      addressLines: [
        '4601 Saint Amand Circle, Suite 101',
        'Fort Worth, TX 76126',
        '(817) 200-7465',
        'info@gratitudeinitiative.org',
      ],
      links: [
        { label: 'About', href: '#overview' },
        { label: 'Programs', href: '#overview' },
        { label: 'Apply Now', href: '#apply' },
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
    defaultProps: { text: 'New Heading' },
  },
  richtext: {
    type: 'richtext',
    label: 'Rich Text',
    description: 'Formatted paragraph content',
    category: 'basic_element',
    defaultProps: { html: '<p>Add formatted text here.</p>' },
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
    defaultProps: { title: 'New Section', description: '' },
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
