import { useEffect, useRef } from 'react';
import { colors, type Figure } from './catalog';
import { frames } from './frames';
import travellers from './art/traveller.webp';
import guides from './art/guides.webp';
import seated from './art/seated.webp';

const rows = [3, 2, 0, 1]; // Lover, magician, king, warrior
const benches = [[17, 1, 280, 328], [17, 332, 280, 317], [17, 656, 280, 326], [17, 987, 280, 324]];

export function Guide({ index, stage = 3, small = false, sit = false }: {
  index: number; stage?: number; small?: boolean; sit?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const row = rows[index];
  const [sx, sy, sw, sh] = benches[row];
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof CanvasRenderingContext2D === 'undefined') return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const atlas = new Image();
    atlas.onload = () => {
      const [x, y, w, h, dx, dy] = frames[row * 4 + stage];
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = false;
      if (sit) context.drawImage(atlas, sx, sy, sw, sh, 0, 0, sw, sh);
      else if (small) context.drawImage(atlas, x + w / 2 - 88, y, 176, 176, 0, 0, 176, 176);
      else context.drawImage(atlas, x, y, w, h, dx, dy, w, h);
    };
    atlas.src = sit ? seated : guides;
    return () => { atlas.onload = null; };
  }, [row, stage, small, sit, sx, sy, sw, sh]);
  return <canvas aria-hidden="true" ref={ref} className={small ? 'miniGuide' : 'sprite guideSprite'}
    width={sit ? sw : small ? 176 : 240} height={sit ? sh : small ? 176 : 336}/>;
}

const rgb = (color: string) => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));

// The traveller sheet uses separate, non-overlapping dye ranges for fabric and leather.
// Keep the original dark outlines, gold embroidery and highlight contrast.
export function dress(data: Uint8ClampedArray, figure: Figure, sitting: boolean) {
  const palette = [figure.skin, figure.hair, figure.coat, figure.scarf].map((n, i) => rgb(colors[i][n] || colors[i][0]));
  for (let k = 0; k < data.length; k += 4) {
    if (data[k + 3] < 30) continue;
    const x = k / 4 % 384, y = Math.floor(k / 4 / 384);
    const r = data[k], g = data[k + 1], b = data[k + 2];
    const light = (r * .3 + g * .59 + b * .11);
    if (light < 22 || light > 236) continue;
    const face = y < 111 && x > 124 && x < 249;
    const hands = y > (sitting ? 228 : 162) && y < (sitting ? 298 : 283) && x > 108 && x < 298;
    let channel = -1;
    if (b > r * 1.22 && g > r * 1.12 && b > g * .86) channel = 2;
    else if (r > g * 1.84 && b > g * .65 && y < 249 && !face) channel = 3;
    else if (face && light < 102 && r > g * 1.14) channel = 1;
    else if ((face || hands) && light > 100 && r > g * 1.11 && g > b * 1.08) channel = 0;
    if (channel < 0) continue;
    const target = palette[channel], reference = [154, 61, 69, 81][channel];
    const factor = Math.min(1, light / reference);
    const shine = Math.max(0, (light - reference) / (264 - reference));
    for (let c = 0; c < 3; c++) {
      const tone = factor * target[c] + (255 - target[c]) * shine;
      data[k + c] = data[k + c] * .18 + tone * .82;
    }
  }
}

// Four little enamel charms for the satchel. One square is three source pixels.
const charms = [
  ['#########  ', '#wwwwwwg###', '#wgggggb#w#', '#wwwwwgb# #', '#wgwgwgb###', '#wwgwggb#  ', ' #gggbb#   ', '  #####    '],
  ['  #####    ', ' #wwttg#   ', '#wwttttg#  ', '#wtttttg#  ', '#ttttttb#  ', ' #gttgb#   ', '  #####g#  ', '       #g# ', '        #b#'],
  ['  #####  ', ' #wwggb# ', '#wgrrrgb#', '#grggrrb#', '#grrgrrb#', ' #grrgb# ', '  #####  ', '  #r#r#  ', '  #b#b#  '],
  ['   ###   ', '  #tgt#  ', ' #twgtt# ', ' #ttgbt# ', '#ttbgbtt#', '#tbgggbt#', '#bb###bb#', '###   ###'],
];
function attachCharm(ctx: CanvasRenderingContext2D, prop: number) {
  const tones: Record<string, string> = { '#': '#341f1b', w: '#fff3cb', g: '#f5bc5a', b: '#9e592a', t: '#4cacac', r: '#c23727' };
  ctx.fillStyle = tones['#'];
  ctx.fillRect(160, 283, 7, 17);
  ctx.fillStyle = tones.g;
  ctx.fillRect(162, 283, 3, 15);
  (charms[prop] || charms[0]).forEach((row, i) => [...row].forEach((key, j) => {
    if (key === ' ') return;
    ctx.fillStyle = tones[key];
    ctx.fillRect(151 + 3*j, 297 + 3*i, 3, 3);
  }));
}

export function Avatar({ figure, seat = false, head = false }: { figure: Figure; seat?: boolean; head?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || typeof CanvasRenderingContext2D === 'undefined') return;
    const context = canvas.getContext('2d');
    if (!context) return;
    let stale = false;
    const sheet = new Image();
    sheet.onload = () => {
      if (stale) return;
      const frame = document.createElement('canvas');
      frame.width = 384;
      frame.height = seat ? 482 : 536;
      const ctx = frame.getContext('2d')!;
      ctx.drawImage(sheet, figure.style * 384, seat ? 542 : 0, 384, frame.height, 0, 0, 384, frame.height);
      const pixels = ctx.getImageData(0, 0, 384, frame.height);
      dress(pixels.data, figure, seat);
      ctx.putImageData(pixels, 0, 0);
      if (!head && !seat) attachCharm(ctx, figure.prop);
      if (figure.glasses) {
        const eyeY = [54, 53, 56, 55][figure.style] + (seat ? 4 : 0);
        ctx.strokeStyle = '#281f20';
        ctx.lineWidth = 3.5;
        for (const x of [201, 230]) {
          ctx.beginPath(); ctx.ellipse(x, eyeY, 11, 9, 0, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillRect(212, eyeY - 2, 8, 3);
      }
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (head) {
        context.imageSmoothingEnabled = false;
        context.drawImage(frame, 118, 0, 156, 156, 0, 0, 64, 64);
      } else context.drawImage(frame, 0, 0);
    };
    sheet.src = travellers;
    return () => { stale = true; };
  }, [figure, head, seat]);
  return <canvas aria-hidden="true" ref={ref} className="sprite" width={head ? 64 : 384} height={head ? 64 : seat ? 482 : 536}/>;
}
