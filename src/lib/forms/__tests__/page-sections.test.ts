import { describe, expect, it } from 'vitest';
import { resolveForm, START_ANCHOR } from '@/lib/forms';
import { createJsocLandingPageContent } from '@/data/mock/jsocTemplate';
import type { FormContent } from '@/types';

describe('page sections resolution & include/exclude', () => {
  it('resolves the JSOC reference landing page with all sections and fields', () => {
    const jsoc = createJsocLandingPageContent();
    const resolved = resolveForm([jsoc], ['form_gratitude']);

    expect(resolved.settings.primaryColor).toBe('#252b69');
    expect(resolved.settings.accentColor).toBe('#a3232d');
    const elements = resolved.items.filter((i) => i.kind === 'element');
    const fields = resolved.items.filter((i) => i.kind === 'field');

    expect(elements.length).toBeGreaterThanOrEqual(18);
    expect(fields.length).toBe(11);
    expect(elements.some((e) => e.element.type === 'hero_banner')).toBe(true);
    expect(elements.some((e) => e.element.type === 'form_section')).toBe(true);
    expect(elements.some((e) => e.element.type === 'site_footer')).toBe(true);
  });

  it('allows child pages to exclude/include unlocked inherited sections', () => {
    const parent: FormContent = {
      settings: { title: 'Parent Page' },
      ownFields: [],
      elements: [
        {
          id: 'sec_hero',
          type: 'hero_banner',
          props: { heading: 'Parent Hero' },
          insertAfter: START_ANCHOR,
          hidden: false,
        },
        {
          id: 'sec_stats',
          type: 'stats_grid',
          props: { introTitle: 'Stats' },
          insertAfter: 'sec_hero',
          hidden: false,
        },
      ],
      overrides: {},
      locks: ['sec_hero'],
    };

    const child: FormContent = {
      settings: {},
      ownFields: [],
      elements: [],
      overrides: {},
      locks: [],
      elementOverrides: {
        sec_hero: { hidden: true, props: { heading: 'Hacked' } },
        sec_stats: { hidden: true },
      },
    };

    const resolved = resolveForm([parent, child], ['p', 'c']);
    const hero = resolved.items.find(
      (i) => i.kind === 'element' && i.element.id === 'sec_hero',
    );
    const stats = resolved.items.find(
      (i) => i.kind === 'element' && i.element.id === 'sec_stats',
    );

    // Locked hero ignores child override & remains included
    expect(hero?.kind === 'element' && hero.element.hidden).toBe(false);
    expect(hero?.kind === 'element' && hero.element.props.heading).toBe(
      'Parent Hero',
    );
    expect(hero?.kind === 'element' && hero.locked).toBe(true);

    // Unlocked stats section is excluded on the child page
    expect(stats?.kind === 'element' && stats.element.hidden).toBe(true);
  });
});
