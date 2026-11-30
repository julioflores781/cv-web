// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOT } from '@/tests/helpers/css';
import { SHARE_FONT_FILES, loadShareFonts } from './fonts';

describe('share image fonts', () => {
  it('OG-T9: exactly 4 latin .woff of @fontsource read from node_modules, OFL-1.1 with their LICENSE, and app/fonts keeps its 7 .woff2', async () => {
    const files = Object.values(SHARE_FONT_FILES);
    expect(files).toHaveLength(4);
    for (const file of files) {
      expect(file, file).toMatch(/node_modules\/@fontsource\/(barlow-condensed|ibm-plex-mono)\/files\/[^/]+-latin-\d{3}-normal\.woff$/);
      expect(file.endsWith('.woff2'), file).toBe(false);
      expect(existsSync(file), file).toBe(true);
    }
    for (const pkg of ['barlow-condensed', 'ibm-plex-mono']) {
      const dir = path.join(ROOT, 'node_modules', '@fontsource', pkg);
      expect((JSON.parse(readFileSync(path.join(dir, 'package.json'), 'utf8')) as { license: string }).license, pkg).toBe('OFL-1.1');
      expect(existsSync(path.join(dir, 'LICENSE')), pkg).toBe(true);
    }
    const appFonts = readdirSync(path.join(ROOT, 'app', 'fonts'));
    expect(appFonts).toHaveLength(7);
    expect(appFonts.every((name) => name.endsWith('.woff2'))).toBe(true);

    // Loaded once per process, with the bytes of those files.
    const fonts = await loadShareFonts();
    expect(await loadShareFonts()).toBe(fonts);
    expect(fonts.map(({ name, weight }) => `${name} ${weight}`)).toEqual(['Barlow Condensed 700', 'Barlow Condensed 600', 'IBM Plex Mono 500', 'IBM Plex Mono 400']);
    expect(fonts.map(({ data }) => data.byteLength)).toEqual(files.map((file) => readFileSync(file).byteLength));
  });
});
