// The link-preview card of a station (og:image, 1200 × 630): the radio's LCD tuned to it, with Ahmed's name, his
// role and the page's address under it, over the LED wall's dots. Made at build time (src/pages/og/[name].png.ts)
// with sharp, which Astro already uses for images. The LCD's seven-segment digits and dot-matrix letters are
// drawn as shapes, so ghost and lit cells line up exactly; the words use the site's Barlow Semi Condensed,
// set by sharp's text renderer (Pango, which also shapes Arabic). An Arabic page's card (2026-12-07) has the
// station's name in Arabic dots on the LCD (src/build/arabic.ts) and the words in Cairo, set from the right.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Dots } from '../lib/bits.ts';
import { cellRows } from '../scripts/ledfont.ts';
import { woffToSfnt } from './woff.ts';

export const CARD = { width: 1200, height: 630 };

// The site's tokens (src/styles/global.css), resolved where they mix.
const C = {
  ground: '#121110',
  dot: '#1a1210',
  glass: '#0b0a0a',
  lit: '#ff3b1f',
  ghost: '#2a1511',
  ghostDot: '#190f0d', // a dot-matrix cell's ghost dots: the ghost at 45% on the glass
  amber: '#ffb000',
  text: '#e6dad3',
  label: '#c2b3ab',
  quiet: '#9a8c85',
};

const FAMILY = 'Barlow Semi Condensed';
let fonts: Record<number, string> | undefined;

let cairo: Record<number, string> | undefined;
/** Cairo's Arabic letters as TTF files, from @fontsource/cairo's WOFF files (a build dependency only). */
function cairoFiles() {
  if (cairo) return cairo;
  const dir = join(tmpdir(), 'ahmedmhamdan-og-fonts');
  mkdirSync(dir, { recursive: true });
  const src = join(process.cwd(), 'node_modules/@fontsource/cairo/files');
  cairo = {};
  for (const weight of [400, 600, 700]) {
    const ttf = join(dir, `cairo-arabic-${weight}.ttf`);
    writeFileSync(ttf, woffToSfnt(readFileSync(join(src, `cairo-arabic-${weight}-normal.woff`))));
    cairo[weight] = ttf;
  }
  return cairo;
}
const CAIRO: Record<number, string> = { 400: 'Cairo,', 600: 'Cairo SemiBold,', 700: 'Cairo, Bold' };

/** Barlow Semi Condensed as TTF files in the system's temp folder, made once from the self-hosted WOFF files. */
function fontFiles() {
  if (fonts) return fonts;
  const dir = join(tmpdir(), 'ahmedmhamdan-og-fonts');
  mkdirSync(dir, { recursive: true });
  const src = join(process.cwd(), 'node_modules/@fontsource/barlow-semi-condensed/files');
  fonts = {};
  for (const weight of [400, 600, 700]) {
    const ttf = join(dir, `barlow-semi-condensed-${weight}.ttf`);
    writeFileSync(ttf, woffToSfnt(readFileSync(join(src, `barlow-semi-condensed-latin-${weight}-normal.woff`))));
    fonts[weight] = ttf;
  }
  return fonts;
}

// Pango font descriptions. The comma ends the family's name: without it Pango reads "Semi Condensed" as a
// width and looks for a family called "Barlow". The SemiBold file names itself as its own family.
const FONT: Record<number, string> = {
  400: `${FAMILY},`,
  600: `${FAMILY} SemiBold,`,
  700: `${FAMILY}, Bold`,
};
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

interface Words {
  data: Buffer;
  w: number;
  h: number;
}

/**
 * A line of words as a transparent PNG, cropped to the ink (so its top is the capitals' top for a line in
 * capitals or starting with one). `spacing` is letter spacing in em, as in the site's CSS.
 */
async function words(text: string, size: number, weight: 400 | 600 | 700, color: string, spacing = 0): Promise<Words> {
  const arabic = /[؀-ۿ]/.test(text);
  const tracking = spacing && !arabic ? ` letter_spacing="${Math.round(spacing * size * 1024)}"` : '';
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}"${tracking}>${esc(text)}</span>`,
      font: `${(arabic ? CAIRO : FONT)[weight]} ${size}`,
      fontfile: (arabic ? cairoFiles() : fontFiles())[weight],
      rgba: true,
      dpi: 72,
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

// Seven-segment digits (the LCD's DSEG7 Classic, redrawn): a cell DW × DH, segments T thick with a gap G at
// each end, and S between cells, where the decimal point sits.
const DH = 156;
const DW = 84;
const T = 17;
const G = 3;
const S = 24;
const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc',
  '8': 'abcdefg', '9': 'abcdfg',
};

/** One segment as a pointed bar: horizontal from x0 to x1 at y, or vertical from y0 to y1 at x. */
function bar(horizontal: boolean, at: number, from: number, to: number) {
  const h = T / 2;
  const [a, b] = [from + G, to - G];
  const pts = horizontal
    ? [[a, at], [a + h, at - h], [b - h, at - h], [b, at], [b - h, at + h], [a + h, at + h]]
    : [[at, a], [at + h, a + h], [at + h, b - h], [at, b], [at - h, b - h], [at - h, a + h]];
  return `<polygon points="${pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ')}"/>`;
}

function digit(x: number, y: number, segs: string) {
  const [l, r] = [x + T / 2, x + DW - T / 2];
  const [t, m, b] = [y + T / 2, y + DH / 2, y + DH - T / 2];
  const all: Record<string, string> = {
    a: bar(true, t, l, r), g: bar(true, m, l, r), d: bar(true, b, l, r),
    f: bar(false, l, t, m), e: bar(false, l, m, b), b: bar(false, r, t, m), c: bar(false, r, m, b),
  };
  return [...segs].map((s) => all[s]).join('');
}

/** The frequency as the LCD shows it: four cells and a point, ghost cells "188.8" under the lit ones. Without a
 *  frequency (a page that is not a station) only the ghost cells show. */
function frequency(x: number, y: number, freq: number | undefined) {
  const lit = freq === undefined ? '' : freq.toFixed(1).replace('.', '').padStart(4, ' ');
  const ghost = '1888';
  let svg = '';
  for (const [cells, color] of [[ghost, C.ghost], [lit, C.lit]] as const) {
    if (!cells) continue;
    svg += `<g fill="${color}">`;
    [...cells].forEach((ch, i) => {
      if (ch !== ' ') svg += digit(x + i * (DW + S), y, SEGMENTS[ch]);
    });
    // The point between the third and fourth cells, lit on every frequency.
    svg += `<rect x="${x + 3 * (DW + S) - S / 2 - T / 2 - 2}" y="${y + DH - T}" width="${T}" height="${T}"/>`;
    svg += '</g>';
  }
  return { svg, width: 4 * DW + 3 * S };
}

/** The station's key in nine dot-matrix cells, ghost dots under the lit ones (the LCD's RadioDot cells). */
function keyCells(x: number, y: number, key: string, pitch: number) {
  const text = key.toUpperCase().padEnd(9, ' ').slice(0, 9);
  const size = pitch * 0.82;
  let ghost = '';
  let lit = '';
  [...text].forEach((ch, i) => {
    const rows = cellRows(ch) ?? cellRows(' ')!;
    for (let r = 0; r < 7; r++)
      for (let c = 0; c < 5; c++) {
        const cell = `<rect x="${(x + (i * 6 + c) * pitch).toFixed(1)}" y="${(y + r * pitch).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}"/>`;
        if (rows[r] & (16 >> c)) lit += cell;
        else ghost += cell;
      }
  });
  return { svg: `<g fill="${C.ghostDot}">${ghost}</g><g fill="${C.lit}">${lit}</g>`, width: (9 * 6 - 1) * pitch, height: 7 * pitch };
}

/** An Arabic page's key: the station's name in dots against the right of a grid of ghost dots (src/lib/lcd.ts). */
function arabicKey(x: number, y: number, name: Dots, cols: number, rows: number, pitch: number) {
  const size = pitch * 0.78;
  const x0 = cols - name.w;
  let ghost = '';
  let lit = '';
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const cell = `<rect x="${(x + c * pitch).toFixed(1)}" y="${(y + r * pitch).toFixed(1)}" width="${size.toFixed(1)}" height="${size.toFixed(1)}"/>`;
      if (c >= x0 && name.m[r * name.w + c - x0]) lit += cell;
      else ghost += cell;
    }
  return { svg: `<g fill="${C.ghostDot}">${ghost}</g><g fill="${C.lit}">${lit}</g>`, width: cols * pitch, height: rows * pitch };
}

/** The LED wall's unlit dots over the whole card. */
function wallDots(pitch: number) {
  const size = pitch * 0.62;
  return (
    `<pattern id="dots" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse">` +
    `<rect x="${(pitch - size) / 2}" y="${(pitch - size) / 2}" width="${size}" height="${size}" rx="1" fill="${C.dot}"/></pattern>`
  );
}

export interface CardStation {
  /** Frequency in MHz; none for a page that is not a station (ghost cells only). */
  freq?: number;
  /** The LCD's key, at most nine characters ("ELANCER", "REACH ME"). */
  key: string;
  /** The page's address without the scheme, e.g. "ahmedhamdan.pages.dev/work/elancer". */
  address: string;
  name: string;
  role: string;
  /** An Arabic page: the station's name in dots for the LCD (in place of the key), and the words set from the right. */
  arabic?: { dots: Dots; cols: number; rows: number };
}

/** The station's card as a PNG. */
export async function renderCard(s: CardStation): Promise<Buffer> {
  const { width: W, height: H } = CARD;
  const pad = 64;

  // The LCD: frequency on the left, the key with the lamps and meter on the right, as on the radio.
  const lcd = { x: pad, y: pad, w: W - 2 * pad, h: 250 };
  const fm = await words('FM', 26, 700, C.lit, 0.2);
  const mhz = await words('MHz', 22, 700, C.quiet, 0.3);
  const tuned = await words('TUNED', 22, 700, C.lit, 0.18);
  const afc = await words('AFC', 22, 700, C.amber, 0.18);

  const digitsY = lcd.y + (lcd.h - DH) / 2;
  const digitsX = lcd.x + 40 + fm.w + 20;
  const freq = frequency(digitsX, digitsY, s.freq);

  const mhzX = digitsX + freq.width + 18;
  const keyX = mhzX + mhz.w + 48;
  const pitch = Math.min(8, (lcd.x + lcd.w - 40 - keyX) / 53);
  const keyY = lcd.y + (s.arabic ? 30 : 56);
  const key = s.arabic
    ? arabicKey(keyX, keyY, s.arabic.dots, s.arabic.cols, s.arabic.rows, (53 * pitch) / s.arabic.cols)
    : keyCells(keyX, keyY, s.key, pitch);

  const lampsY = keyY + key.height + (s.arabic ? 24 : 36);
  const bars = Array.from({ length: 10 }, (_, i) => {
    const x = keyX + tuned.w + 24 + afc.w + 28 + i * 13;
    return `<rect x="${x}" y="${lampsY - 2}" width="9" height="${tuned.h + 4}" rx="1.5" fill="${i > 7 ? C.amber : C.lit}"/>`;
  }).join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>${wallDots(12)}
      <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity="0.55"/><stop offset="0.18" stop-color="#000" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="${C.ground}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)"/>
    <rect x="${lcd.x - 14}" y="${lcd.y - 14}" width="${lcd.w + 28}" height="${lcd.h + 28}" rx="26" fill="#211d1a"/>
    <rect x="${lcd.x}" y="${lcd.y}" width="${lcd.w}" height="${lcd.h}" rx="16" fill="${C.glass}"/>
    <rect x="${lcd.x}" y="${lcd.y}" width="${lcd.w}" height="${lcd.h}" rx="16" fill="url(#shade)"/>
    ${freq.svg}
    ${key.svg}
    ${bars}
  </svg>`;

  // Arabic letters reach further above and below the line than Latin capitals: the name is a little smaller, and
  // the lines stand on the address, from the bottom up, so they never meet whatever their heights.
  const name = await words(s.name, s.arabic ? 80 : 104, 700, C.text);
  const role = await words(s.role, s.arabic ? 38 : 40, 400, C.label);
  const address = await words(s.address, 28, 600, C.lit, 0.02);
  const roleY = s.arabic ? H - pad - address.h - 30 - role.h : 0;
  const nameY = s.arabic ? roleY - 26 - name.h : lcd.y + lcd.h + 14 + 56;

  return sharp(Buffer.from(svg))
    .composite([
      { input: fm.data, left: lcd.x + 40, top: Math.round(digitsY + DH - fm.h) },
      { input: mhz.data, left: Math.round(mhzX), top: Math.round(digitsY + 2) },
      { input: tuned.data, left: Math.round(keyX), top: Math.round(lampsY) },
      { input: afc.data, left: Math.round(keyX + tuned.w + 24), top: Math.round(lampsY) },
      // Arabic reads from the right: its lines stand against the right edge.
      { input: name.data, left: s.arabic ? W - pad - name.w : pad, top: Math.round(nameY) },
      { input: role.data, left: s.arabic ? W - pad - role.w : pad, top: Math.round(s.arabic ? roleY : nameY + name.h + 30) },
      { input: address.data, left: s.arabic ? W - pad - address.w : pad, top: H - pad - address.h },
    ])
    .png({ palette: true, colours: 64, effort: 10 })
    .toBuffer();
}
