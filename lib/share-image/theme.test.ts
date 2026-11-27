// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT, readText, tokensOf } from '@/tests/helpers/css';
import { SHARE_THEMES, shareModeOf } from './theme';

const globals = readText('app/globals.css');
const plano = tokensOf(globals, ':root');
const obra = tokensOf(globals, '[data-mode="services"]');
const hex = (value: string | undefined): string => (value ?? '').toUpperCase();

describe('share image theme', () => {
  it('OG-T8: plano mirrors :root (accent-plano), obra mirrors [data-mode="services"] (accent-obra), both with accent-ink; the meshes are the files of public/ and each page has its mode', () => {
    expect(hex(SHARE_THEMES.plano.bg)).toBe(hex(plano['--bg']));
    expect(hex(SHARE_THEMES.plano.ink)).toBe(hex(plano['--ink']));
    expect(hex(SHARE_THEMES.plano.muted)).toBe(hex(plano['--muted']));
    expect(hex(SHARE_THEMES.plano.accent)).toBe(hex(plano['--accent-plano']));

    expect(hex(SHARE_THEMES.obra.bg)).toBe(hex(obra['--bg']));
    expect(hex(SHARE_THEMES.obra.ink)).toBe(hex(obra['--ink']));
    expect(hex(SHARE_THEMES.obra.muted)).toBe(hex(obra['--muted']));
    expect(hex(SHARE_THEMES.obra.accent)).toBe(hex(plano['--accent-obra']));

    for (const theme of Object.values(SHARE_THEMES)) expect(hex(theme.accentInk)).toBe(hex(plano['--accent-ink']));

    // The same mesh files the web paints with `.gridbg` (OG-A9).
    for (const [mode, theme] of Object.entries(SHARE_THEMES)) {
      const file = path.join(ROOT, 'public', theme.grid);
      expect(existsSync(file), mode).toBe(true);
      expect(globals, mode).toContain(`url(/${theme.grid})`);
      expect(readFileSync(file, 'utf8'), mode).toMatch(/^<svg/);
    }
    expect(shareModeOf('services')).toBe('obra');
    expect(shareModeOf('profile')).toBe('plano');
  });
});
