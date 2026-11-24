import { describe, expect, it } from 'vitest';
import { properties, readText, rules } from '@/tests/helpers/css';

describe('project-featured sources', () => {
  it('FF-T2: neither project-featured.module.css nor project-featured.tsx names factKey (the h-NN label is gone with its rule)', () => {
    const css = readText('components/project-featured.module.css');
    const tsx = readText('components/project-featured.tsx');
    // The files read are the real ones: the facts grid and its text class are still there.
    expect(rules(css).map((rule) => rule.selector)).toEqual(expect.arrayContaining(['.facts', '.fact', '.factText']));
    expect(tsx).toContain('styles.factText');
    expect(css).not.toContain('factKey');
    expect(tsx).not.toContain('factKey');
  });

  it('FS-T3: neither file names boxKey (the per-box «stack» label is gone with its rule) and .stackLabel is the design column label: 12px, muted, uppercase, 0.08em', () => {
    const css = readText('components/project-featured.module.css');
    const tsx = readText('components/project-featured.tsx');
    const label = rules(css).find((rule) => rule.selector === '.stackLabel');
    expect(label).toBeDefined();
    expect(Object.fromEntries(properties(label?.body ?? ''))).toMatchObject({
      'font-size': '12px',
      color: 'var(--muted)',
      'text-transform': 'uppercase',
      'letter-spacing': '0.08em',
    });
    expect(tsx).toContain('styles.stackLabel');
    expect(css).not.toContain('boxKey');
    expect(tsx).not.toContain('boxKey');
  });
});
