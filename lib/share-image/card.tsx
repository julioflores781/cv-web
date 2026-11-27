import type { CSSProperties, ReactElement } from 'react';
import { SHARE_FAMILIES } from './fonts';
import { SHARE_IMAGE_HEIGHT, SHARE_IMAGE_WIDTH, type ShareCardModel } from './model';
import type { ShareTheme } from './theme';

/*
 * The share image (1200 x 630): the «LinkedIn cover» of the design (`design/artifact-v2/project/LinkedIn.dc.html`) adapted to the
 * Open Graph size. Rendered by next/og (Satori), so only inline styles in its CSS subset: flexbox (every element with more than one
 * child is `display: flex`), no grid, and SVG made of polygons and lines only (no <text>, which would need a font inside the SVG).
 * Any visual change here must bump SHARE_IMAGE_REVISION (`model.ts`).
 */

/** Width of the left column with the port hexagon. */
const ART_WIDTH = 440;
const CENTER = { x: ART_WIDTH / 2, y: SHARE_IMAGE_HEIGHT / 2 };
/** Circumradius of the outline rings (outer, middle, inner) and of the lime/emerald core. */
const RINGS = [300, 210, 140] as const;
const CORE_RADIUS = 86;
const SIN60 = Math.sqrt(3) / 2;
const CORE = { width: Math.round(2 * SIN60 * CORE_RADIUS), height: 2 * CORE_RADIUS };
const PORT = 10;

type Point = [number, number];
type Hexagon = [Point, Point, Point, Point, Point, Point];

/** Vertices of a pointy-top hexagon, clockwise from the top. */
function vertices(radius: number): Hexagon {
  const { x, y } = CENTER;
  const dx = SIN60 * radius;
  return [
    [x, y - radius],
    [x + dx, y - radius / 2],
    [x + dx, y + radius / 2],
    [x, y + radius],
    [x - dx, y + radius / 2],
    [x - dx, y - radius / 2],
  ];
}

const points = (list: Point[]): string => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** Pixels the tests sample: a background point in the right margin (centre of a mesh cell) and a point of the core above the initials. */
export const SHARE_CARD_PROBES = {
  background: { x: 1176, y: 582 },
  core: { x: CENTER.x, y: Math.round(CENTER.y - CORE.height * 0.3) },
} as const;

export interface ShareCardProps {
  model: ShareCardModel;
  theme: ShareTheme;
  /** The mesh of the mode as a `data:` URI (read from `public/`). */
  grid: string;
}

function PortHexagon({ theme }: { theme: ShareTheme }): ReactElement {
  const middle = vertices(RINGS[1]);
  const inner = vertices(RINGS[2]);
  const accentSpoke = middle[4];
  return (
    <svg
      width={ART_WIDTH}
      height={SHARE_IMAGE_HEIGHT}
      viewBox={`0 0 ${ART_WIDTH} ${SHARE_IMAGE_HEIGHT}`}
      style={{ position: 'absolute', left: 0, top: 0 }}
    >
      <polygon points={points(vertices(RINGS[0]))} fill="none" stroke={theme.ink} strokeOpacity={0.3} strokeWidth={1} />
      <polygon points={points(middle)} fill="none" stroke={theme.ink} strokeOpacity={0.6} strokeWidth={1.2} />
      <polygon points={points(inner)} fill="none" stroke={theme.ink} strokeOpacity={0.6} strokeWidth={1.2} strokeDasharray="5 5" />
      {middle.map(([x, y], index) =>
        index === 4 ? null : (
          <line key={index} x1={CENTER.x} y1={CENTER.y} x2={x} y2={y} stroke={theme.ink} strokeOpacity={0.4} strokeWidth={1} />
        ),
      )}
      <line x1={CENTER.x} y1={CENTER.y} x2={accentSpoke[0]} y2={accentSpoke[1]} stroke={theme.accent} strokeWidth={3} strokeDasharray="7 7" />
      {inner.map(([x, y], index) => (
        <polygon
          key={index}
          points={points([
            [x - PORT / 2, y - PORT / 2],
            [x + PORT / 2, y - PORT / 2],
            [x + PORT / 2, y + PORT / 2],
            [x - PORT / 2, y + PORT / 2],
          ])}
          fill={theme.ink}
        />
      ))}
    </svg>
  );
}

const clamp = (lines: number): CSSProperties => ({ display: 'block', lineClamp: lines });

/** The card. Pure: the fonts, the theme and the mesh come in; `render.ts` turns it into a PNG. */
export function ShareCard({ model, theme, grid }: ShareCardProps): ReactElement {
  return (
    <div
      style={{
        width: SHARE_IMAGE_WIDTH,
        height: SHARE_IMAGE_HEIGHT,
        display: 'flex',
        backgroundColor: theme.bg,
        backgroundImage: `url(${grid})`,
        backgroundSize: '84px 48.5px',
        color: theme.ink,
      }}
    >
      <div style={{ position: 'relative', display: 'flex', width: ART_WIDTH, height: SHARE_IMAGE_HEIGHT, flexShrink: 0 }}>
        <PortHexagon theme={theme} />
        <div
          data-part="core"
          style={{
            position: 'absolute',
            left: CENTER.x - CORE.width / 2,
            top: CENTER.y - CORE.height / 2,
            width: CORE.width,
            height: CORE.height,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            clipPath: 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)',
            backgroundColor: theme.accent,
            color: theme.accentInk,
            fontFamily: SHARE_FAMILIES.head,
            fontWeight: 700,
            fontSize: 68,
          }}
        >
          <span data-part="initials">{model.initials}</span>
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', width: SHARE_IMAGE_WIDTH - ART_WIDTH, padding: '56px 64px 48px 16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flexGrow: 1, gap: 28 }}>
          {model.eyebrow ? (
            // A row, so the highlighted box is as wide as its text (and wraps at the column).
            <div style={{ display: 'flex' }}>
              <div
                data-part="eyebrow"
                style={{
                  ...clamp(2),
                  padding: '6px 14px',
                  backgroundColor: theme.accent,
                  color: theme.accentInk,
                  fontFamily: SHARE_FAMILIES.mono,
                  fontWeight: 500,
                  fontSize: 24,
                  lineHeight: 1.3,
                }}
              >
                {model.eyebrow}
              </div>
            </div>
          ) : null}
          {/* Four lines at 88 px: the profile headline needs them; longer text is cut with an ellipsis. */}
          <div
            data-part="headline"
            style={{
              ...clamp(4),
              fontFamily: SHARE_FAMILIES.head,
              fontWeight: 700,
              fontSize: 88,
              lineHeight: 0.92,
              textTransform: 'uppercase',
            }}
          >
            {model.headline}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 24 }}>
          <div
            data-part="name"
            style={{
              ...clamp(1),
              minWidth: 0,
              fontFamily: SHARE_FAMILIES.head,
              fontWeight: 600,
              fontSize: 32,
              lineHeight: 1.1,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
            }}
          >
            {model.name}
          </div>
          {/* Never clipped: the domain is what the reader has to see. */}
          <div
            data-part="host"
            style={{ display: 'flex', flexShrink: 0, color: theme.muted, fontFamily: SHARE_FAMILIES.mono, fontWeight: 400, fontSize: 24 }}
          >
            {model.host}
          </div>
        </div>
      </div>
    </div>
  );
}
