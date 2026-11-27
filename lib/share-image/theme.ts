import type { PageId } from '@/lib/i18n/routes';

/** The colours and background mesh of one visual mode of the share image. */
export interface ShareTheme {
  bg: string;
  ink: string;
  muted: string;
  accent: string;
  accentInk: string;
  /** File under `public/` with the hexagonal mesh of the mode (the one the web uses). */
  grid: string;
}

/**
 * Share image colours: a mirror of the tokens of `app/globals.css` (`theme.test.ts` keeps them in sync). «plano» (dark, lime) is the
 * profile; «obra» (paper, emerald) is the services page, as in the brand sheet.
 */
export const SHARE_THEMES = {
  plano: { bg: '#0F2A1F', ink: '#F1F6EE', muted: '#B5CABB', accent: '#C6F24E', accentInk: '#0A2016', grid: 'hex-grid-plano.svg' },
  obra: { bg: '#F4F3EC', ink: '#12382A', muted: '#486255', accent: '#2FC98A', accentInk: '#0A2016', grid: 'hex-grid-obra.svg' },
} as const satisfies Record<string, ShareTheme>;

export type ShareMode = keyof typeof SHARE_THEMES;

/** The mode of a page: the services page speaks as an offer («obra»), the profile as a professional («plano»). */
export function shareModeOf(page: PageId): ShareMode {
  return page === 'services' ? 'obra' : 'plano';
}
