import type { ElementType, ResolvedItem } from '@/types';
import { getElementDisplayLabel, SECTION_REGISTRY } from './sections';

const SECTION_FIELDS_GUIDE: Record<ElementType, string[]> = {
  page_header: [
    'Brand name',
    'Tagline (optional)',
    'Header button label (optional)',
  ],
  hero_banner: [
    'Crest / badge text',
    'Headline (H1)',
    'Hero description',
    'Primary CTA button label',
  ],
  sticky_nav: ['Navigation button labels (2-4 short jump-link labels)'],
  banner_cta: [
    'Heading',
    'Subtitle (optional)',
    'Body copy (optional)',
    'CTA button label (optional)',
  ],
  split_feature: [
    'Eyebrow badge',
    'Heading',
    'Lead paragraph',
    'Bullet points (or Feature blocks: title + description)',
    'Closing note',
    'Action button labels',
  ],
  testimonial: [
    'Top section heading (optional)',
    'Top section subtitle (optional)',
    'Quote',
    'Attribution (name & role)',
  ],
  icon_pillars: [
    'Heading',
    'Subtitle',
    '3 Pillar titles & optional descriptions',
  ],
  stats_grid: [
    'Intro card title',
    'Intro card body',
    'Intro footnote',
    'Stat cards (value + description for each)',
  ],
  process_steps: [
    'Eyebrow',
    'Heading',
    'Subtitle',
    'Numbered step cards (title + description)',
  ],
  service_cards: [
    'Eyebrow',
    'Heading',
    'Subtitle',
    'Service cards (title, description, Read More link)',
    'Optional bottom CTA button',
  ],
  contact_split: [
    'Left dark support card (eyebrow, heading, copy, contact lines)',
    'Right frosted card (heading, copy, CTA button)',
  ],
  logo_strip: ['Heading', 'Subtitle', 'Partner names'],
  content_columns: [
    'Column 1: Heading, subheadings, paragraphs, bullets, footnote',
    'Column 2: Heading, subheadings, paragraphs, bullets, footnote',
  ],
  accordion: [
    'Section heading',
    'Accordion items (Title, Intro paragraph, and Bullet points for each item)',
  ],
  form_section: [
    'Form section heading',
    'Urgency note (optional)',
    'Subheading',
    'Intro instructions',
    'Submit button label',
    'Footer disclaimer',
    'Contact email',
  ],
  trust_donate: ['Heading', 'Tax-exempt / legal subtext', 'Button label'],
  site_footer: [
    'Organization name',
    'Address & contact lines',
    'Footer link labels',
    'Newsletter heading',
    'Copyright bar',
  ],
  logo: ['Alt text'],
  heading: ['Heading text'],
  richtext: ['Paragraph content'],
  divider: [],
  section: ['Section title', 'Description'],
};

export interface SectionPromptSummary {
  id: string;
  label: string;
  typeLabel: string;
  fields: string[];
}

export function extractActivePageSections(
  items: ResolvedItem[],
): SectionPromptSummary[] {
  const sections: SectionPromptSummary[] = [];
  for (const item of items) {
    if (item.kind !== 'element') continue;
    if (item.element.hidden) continue;
    const fields = SECTION_FIELDS_GUIDE[item.element.type] ?? [];
    if (fields.length === 0) continue;
    sections.push({
      id: item.element.id,
      label: getElementDisplayLabel(
        item.element.type,
        item.element.props,
        item.element.sectionLabel,
      ),
      typeLabel:
        SECTION_REGISTRY[item.element.type]?.label ?? item.element.type,
      fields,
    });
  }
  return sections;
}

export function buildAiCopyPrompt({
  pageName,
  items,
  companyNotes,
}: {
  pageName: string;
  items: ResolvedItem[];
  companyNotes?: string;
}): string {
  const sections = extractActivePageSections(items);
  const formFields = items
    .filter(
      (i): i is Extract<ResolvedItem, { kind: 'field' }> => i.kind === 'field',
    )
    .filter((i) => !i.field.hidden)
    .map((i) => `- ${i.field.label}${i.field.required ? ' (Required)' : ''}`);

  const lines: string[] = [
    `You are an expert conversion copywriter helping me finish building my landing page "${pageName || 'Landing Page'}".`,
    '',
    'Below are the exact active sections currently on my page and the exact fields I need to fill in for each section.',
    '',
    companyNotes?.trim()
      ? `MY COMPANY / OFFER DETAILS:\n${companyNotes.trim()}`
      : 'INSTRUCTIONS FOR YOU:\n1. First, if I have not pasted my company/offer details below, ask me 4-5 quick questions about my company, target audience, main offer, proof points, and CTA.\n2. Once you have my details, write high-converting, concise copy formatted SECTION BY SECTION using the exact section names and field labels below so I can copy and paste each field directly into my page builder.',
    '',
    '=== ACTIVE PAGE SECTIONS & REQUIRED FIELDS ===',
  ];

  if (sections.length === 0) {
    lines.push(
      '(No page sections added yet — suggest copy for Hero, Features, Testimonial, Form, and Footer.)',
    );
  } else {
    sections.forEach((sec, idx) => {
      lines.push(`\n${idx + 1}. ${sec.label} [${sec.typeLabel}]`);
      sec.fields.forEach((field) => lines.push(`   - ${field}`));
    });
  }

  if (formFields.length > 0) {
    lines.push('\n=== EMBEDDED FORM FIELDS (for reference) ===');
    lines.push(...formFields);
  }

  lines.push(
    '',
    'OUTPUT FORMAT: Return each section numbered in the same order above, with each field label in bold followed by the exact ready-to-paste text.',
  );

  return lines.join('\n');
}
