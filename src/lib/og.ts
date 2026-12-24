// Share cards: the 1200x630 picture that Telegram, LinkedIn and other apps show next to a link.
// Drawn at build time from the same data as the pages, so there is nothing to export or upload by hand.
// satori lays out the card and turns the text into outlines (the build machine needs no installed fonts),
// sharp writes the PNG. Only prerendered routes import this file: neither package reaches the function.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import type { Group } from './data';

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

export interface Card {
  kind: string;
  group?: Group;
  title: string;
  /** Up to three short facts along the bottom, the first one emphasized. */
  facts: string[];
}

type Style = Record<string, string | number>;
type El = { type: string; props: Record<string, unknown> };
const el = (type: string, style: Style, children?: unknown, rest: Record<string, unknown> = {}): El => ({
  type,
  props: { style, children, ...rest },
});

// The colours of global.css, which a PNG cannot read.
const C = { graphite: '#2f3540', ink: '#f8fafc', muted: '#cbd2dc', border: 'rgba(255,255,255,0.18)' };

const root = process.cwd();
const font = (subset: string, weight: number) =>
  readFile(join(root, `node_modules/@fontsource/inter/files/inter-${subset}-${weight}-normal.woff`));

const assets = (async () => {
  const [latin500, latin700, ext500, ext700, logo] = await Promise.all([
    font('latin', 500),
    font('latin', 700),
    font('latin-ext', 500),
    font('latin-ext', 700),
    sharp(join(root, 'public/images/brand/gdg-cloud-milano-wordmark.webp'))
      .resize({ height: 80 })
      .png()
      .toBuffer({ resolveWithObject: true }),
  ]);
  return {
    fonts: [
      { name: 'Inter', data: latin500, weight: 500 as const },
      { name: 'Inter', data: latin700, weight: 700 as const },
      { name: 'Inter Ext', data: ext500, weight: 500 as const },
      { name: 'Inter Ext', data: ext700, weight: 700 as const },
    ],
    logo: {
      src: `data:image/png;base64,${logo.data.toString('base64')}`,
      width: Math.round((logo.info.width / logo.info.height) * 40),
      height: 40,
    },
  };
})();

// The drafting-paper dots of .hero-band.
const dots = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_WIDTH}" height="${CARD_HEIGHT}"><defs><pattern id="p" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="1.4" fill="#cbd5e1" fill-opacity=".18"/></pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`,
).toString('base64')}`;

/** The event mark of the site: shape and colour together, with the light edge used on graphite. */
function mark(group: Group): El {
  const base = { width: 28, height: 28, boxSizing: 'border-box', display: 'flex' };
  const edge = '3px solid rgba(255,255,255,0.85)';
  if (group === 'online') return el('div', { ...base, borderRadius: 14, border: '6px solid #86efac' });
  if (group === 'other')
    return el('div', { ...base, borderRadius: 3, background: '#f9ab00', border: edge, transform: 'rotate(45deg) scale(0.86)' });
  return el('div', { ...base, borderRadius: 14, background: group === 'devfest' ? '#d93025' : '#1a73e8', border: edge });
}

const titleSize = (t: string) => (t.length <= 28 ? 104 : t.length <= 48 ? 80 : t.length <= 80 ? 66 : 54);

export async function renderCard(card: Card): Promise<Uint8Array<ArrayBuffer>> {
  const { fonts, logo } = await assets;
  const tree = el(
    'div',
    {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '56px 64px',
      background: C.graphite,
      backgroundImage: `url(${dots})`,
      color: C.ink,
      fontFamily: 'Inter, Inter Ext',
    },
    [
      el('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
        el('div', { display: 'flex', background: '#ffffff', borderRadius: 14, padding: '12px 18px' }, [
          el('img', { width: logo.width, height: logo.height }, undefined, logo),
        ]),
        el('div', { display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, fontWeight: 500, color: C.muted }, [
          ...(card.group ? [mark(card.group)] : []),
          el('div', { display: 'flex' }, card.kind),
        ]),
      ]),
      el(
        'div',
        {
          display: 'block',
          lineClamp: 4,
          fontSize: titleSize(card.title),
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: '-0.025em',
          textWrap: 'balance',
          wordBreak: 'break-word',
        },
        card.title,
      ),
      el(
        'div',
        { display: 'flex', borderTop: `2px solid ${C.border}`, paddingTop: 28, fontSize: 30, gap: 48 },
        card.facts.map((fact, i) =>
          el(
            'div',
            {
              display: 'block',
              lineClamp: 1,
              flexShrink: i === card.facts.length - 1 ? 1 : 0,
              fontWeight: i === 0 ? 700 : 500,
              color: i === 0 ? C.ink : C.muted,
            },
            fact,
          ),
        ),
      ),
    ],
  );
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], { width: CARD_WIDTH, height: CARD_HEIGHT, fonts });
  // Flat colours: a palette PNG is about a quarter of the size.
  return new Uint8Array(await sharp(Buffer.from(svg)).png({ palette: true, colours: 128, compressionLevel: 9 }).toBuffer());
}
