import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { resumeEs } from '@/tests/fixtures/resume';
import { ShareCard } from './card';
import { shareCardModel, type ShareCardModel } from './model';
import { SHARE_THEMES } from './theme';

const GRID = 'data:image/svg+xml;base64,PHN2Zy8+';
const services = shareCardModel(resumeEs, { lang: 'es', page: 'services' }, 'https://cv.example.test');

function draw(model: ShareCardModel): { markup: string; doc: Document } {
  const markup = renderToStaticMarkup(<ShareCard model={model} theme={SHARE_THEMES.obra} grid={GRID} />);
  return { markup, doc: new DOMParser().parseFromString(markup, 'text/html') };
}

const styleOf = (doc: Document, part: string): string => doc.querySelector(`[data-part="${part}"]`)?.getAttribute('style') ?? '';

describe('ShareCard', () => {
  it('OG-T10: initials, eyebrow, headline, name and host in that order; no remote image nor SVG text; the host is never clamped, the eyebrow and the headline are; no eyebrow block when it is empty', () => {
    const { markup, doc } = draw(services);
    const texts = [services.initials, services.eyebrow, services.headline, services.name, services.host];
    const positions = texts.map((text) => markup.indexOf(text));
    for (const [index, position] of positions.entries()) expect(position, texts[index]).toBeGreaterThanOrEqual(0);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    for (const part of ['initials', 'eyebrow', 'headline', 'name', 'host']) {
      expect(doc.querySelector(`[data-part="${part}"]`)?.textContent, part).toBe(services[part as keyof ShareCardModel]);
    }

    expect([...doc.querySelectorAll('img')].filter((img) => /^https?:/i.test(img.getAttribute('src') ?? ''))).toEqual([]);
    expect(doc.querySelectorAll('svg text')).toHaveLength(0);
    expect(markup).not.toMatch(/https?:\/\/(?!www\.w3\.org)/);

    expect(styleOf(doc, 'host')).not.toMatch(/line-clamp/);
    expect(styleOf(doc, 'eyebrow')).toMatch(/line-clamp:\s*2/);
    // Four lines, not the three of the plan: the approved profile headline takes four at 88 px (see impl.md).
    expect(styleOf(doc, 'headline')).toMatch(/line-clamp:\s*4/);
    expect(styleOf(doc, 'name')).toMatch(/line-clamp:\s*1/);

    const bare = draw({ ...services, eyebrow: '' });
    expect(bare.doc.querySelector('[data-part="eyebrow"]')).toBeNull();
    expect(bare.doc.querySelector('[data-part="headline"]')?.textContent).toBe(services.headline);
  });
});
