import { readFile } from 'node:fs/promises';
import path from 'node:path';

/** Families of the share image: Barlow Condensed (display) and IBM Plex Mono (labels), as in the web. */
export const SHARE_FAMILIES = {
  head: 'Barlow Condensed',
  mono: 'IBM Plex Mono',
} as const;

const fontsource = (pkg: string, file: string): string => path.join(process.cwd(), 'node_modules', '@fontsource', pkg, 'files', file);

/** Static latin `.woff` straight from @fontsource (next/og reads ttf, otf and woff, not woff2). No copies in the repo. */
export const SHARE_FONT_FILES = {
  head700: fontsource('barlow-condensed', 'barlow-condensed-latin-700-normal.woff'),
  head600: fontsource('barlow-condensed', 'barlow-condensed-latin-600-normal.woff'),
  mono500: fontsource('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff'),
  mono400: fontsource('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff'),
} as const;

/** A font as `ImageResponse` takes it (its `data` accepts the Node `Buffer` that `readFile` returns). */
export interface ShareFont {
  name: string;
  data: Buffer;
  weight: 400 | 500 | 600 | 700;
  style: 'normal';
}

const FACES: Array<{ file: keyof typeof SHARE_FONT_FILES; name: string; weight: ShareFont['weight'] }> = [
  { file: 'head700', name: SHARE_FAMILIES.head, weight: 700 },
  { file: 'head600', name: SHARE_FAMILIES.head, weight: 600 },
  { file: 'mono500', name: SHARE_FAMILIES.mono, weight: 500 },
  { file: 'mono400', name: SHARE_FAMILIES.mono, weight: 400 },
];

async function readFace({ file, name, weight }: (typeof FACES)[number]): Promise<ShareFont> {
  // Not traced by Turbopack (a dynamic path would trace the whole project): `outputFileTracingIncludes` in next.config.ts ships the files.
  const data = await readFile(/*turbopackIgnore: true*/ SHARE_FONT_FILES[file]);
  return { name, data, weight, style: 'normal' };
}

let loaded: Promise<ShareFont[]> | undefined;

/** The four faces, read once per process. A failed read is not kept, so the next render tries again. */
export function loadShareFonts(): Promise<ShareFont[]> {
  if (!loaded) {
    const pending = Promise.all(FACES.map(readFace));
    loaded = pending;
    pending.catch(() => {
      if (loaded === pending) loaded = undefined;
    });
  }
  return loaded;
}
