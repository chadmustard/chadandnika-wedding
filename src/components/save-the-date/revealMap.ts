import { BAJA, CABO, EAST_NA, MAINLAND, PACIFIC_NORTH, RIDGE, type Pt } from './coastline';

/**
 * The hidden map under the save-the-date scratch-off: ocean, land, and labels
 * for Baja California and Cabo San Lucas. Drawn on the canvas (no image
 * files), in the same coordinate space as the coastline so it lines up with
 * the animated outline. Copied into docs/design/save-the-date-11-11-27.html;
 * keep the two in step.
 */

/**
 * One closed shape for the land: up the Pacific coast from Alaska, around the
 * Baja Peninsula, down the Mexican mainland and round the Gulf and Atlantic
 * coasts, then closed far to the north, off screen.
 */
export const LAND: Pt[] = [
  { x: PACIFIC_NORTH[PACIFIC_NORTH.length - 1].x, y: -3000 },
  ...PACIFIC_NORTH.slice().reverse(),
  ...BAJA.slice(1),
  ...MAINLAND.slice(1),
  ...EAST_NA.slice(1),
  { x: EAST_NA[EAST_NA.length - 1].x, y: -3000 },
];

/** Where the page places the map: screen centre, rotation, zoom, map origin. */
export type MapFrame = {
  cx: number;
  cy: number;
  rot: number;
  scale: number;
  ox: number;
  oy: number;
  portrait: boolean;
};

export function applyFrame(ctx: CanvasRenderingContext2D, f: MapFrame) {
  ctx.translate(f.cx, f.cy);
  ctx.rotate(f.rot);
  ctx.scale(f.scale, f.scale);
  ctx.translate(-f.ox, -f.oy);
}

/** Map point -> screen point (CSS pixels). */
export function project(f: MapFrame, p: Pt): Pt {
  const x = (p.x - f.ox) * f.scale;
  const y = (p.y - f.oy) * f.scale;
  const c = Math.cos(f.rot);
  const s = Math.sin(f.rot);
  return { x: f.cx + x * c - y * s, y: f.cy + x * s + y * c };
}

function smoothPath(ctx: CanvasRenderingContext2D, pts: Pt[], close: boolean) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const xc = (pts[i].x + pts[i + 1].x) * 0.5;
    const yc = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
  if (close) ctx.closePath();
}

function label(
  ctx: CanvasRenderingContext2D,
  text: string,
  at: Pt,
  opts: {
    font: string;
    color: string;
    angle?: number;
    spacing?: number;
    align?: CanvasTextAlign;
  },
) {
  ctx.save();
  ctx.translate(at.x, at.y);
  ctx.rotate(opts.angle ?? 0);
  ctx.font = opts.font;
  ctx.textAlign = opts.align ?? 'center';
  ctx.textBaseline = 'middle';
  if (opts.spacing) {
    // Canvas letterSpacing is not everywhere yet; space the letters by hand.
    const chars = Array.from(text);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + opts.spacing * (chars.length - 1);
    let x = opts.align === 'right' ? -total : opts.align === 'left' ? 0 : -total / 2;
    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(4, 10, 14, 0.75)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = opts.color;
    chars.forEach((ch, i) => {
      ctx.fillText(ch, x, 0);
      x += widths[i] + opts.spacing!;
    });
  } else {
    ctx.shadowColor = 'rgba(4, 10, 14, 0.75)';
    ctx.shadowBlur = 6;
    ctx.fillStyle = opts.color;
    ctx.fillText(text, 0, 0);
  }
  ctx.restore();
}

/**
 * Paint the whole map (ocean, shallows, land, ridge, labels) for this frame.
 * `fonts` are CSS font-family lists for the display script and body serif.
 */
export function drawRevealMap(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  f: MapFrame,
  fonts: { display: string; body: string },
) {
  // Ocean: deep night-blue, a touch lighter toward the coast.
  const sea = ctx.createLinearGradient(0, 0, width, height);
  sea.addColorStop(0, '#0a2433');
  sea.addColorStop(0.55, '#0e3446');
  sea.addColorStop(1, '#0b2a39');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  applyFrame(ctx, f);

  // Shallows: soft bands of lighter water hugging the coast.
  smoothPath(ctx, LAND, true);
  ctx.lineJoin = 'round';
  for (const [w, a] of [
    [70, 0.05],
    [44, 0.07],
    [24, 0.09],
    [10, 0.12],
  ]) {
    ctx.lineWidth = w;
    ctx.strokeStyle = `rgba(92, 176, 186, ${a})`;
    ctx.stroke();
  }

  // Land: muted desert sage, warmer and sandier toward the cape.
  const land = ctx.createLinearGradient(100, 60, 420, 470);
  land.addColorStop(0, '#3c4a33');
  land.addColorStop(0.6, '#4a5537');
  land.addColorStop(1, '#6b6040');
  ctx.fillStyle = land;
  smoothPath(ctx, LAND, true);
  ctx.fill();

  // Sierra spine down the peninsula and mainland: a faint darker ridge.
  ctx.save();
  ctx.clip();
  smoothPath(ctx, RIDGE, false);
  ctx.lineCap = 'round';
  ctx.lineWidth = 22;
  ctx.strokeStyle = 'rgba(30, 38, 26, 0.35)';
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(28, 34, 24, 0.35)';
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  // Labels, in screen space so they stay crisp and upright-ish.
  const px = (n: number) => Math.round(n);
  const zoom = f.portrait ? Math.min(1.25, width / 390) : Math.min(1.25, Math.max(0.8, width / 1280));
  const along = Math.atan2(CABO.y - 99, CABO.x - 150) + f.rot; // peninsula axis on screen
  const oceanColor = 'rgba(176, 222, 226, 0.78)';
  const gold = 'rgba(222, 190, 122, 0.95)';

  const bajaAt = project(f, f.portrait ? { x: 262, y: 300 } : { x: 150, y: 200 });
  label(ctx, 'Baja California', bajaAt, {
    font: `400 ${px((f.portrait ? 30 : 30) * zoom)}px ${fonts.display}`,
    color: gold,
    angle: along,
  });

  // Portrait: the open sea below Cabo, clear of the stacked date.
  const pacificAt = f.portrait
    ? (() => {
        const c = project(f, CABO);
        return { x: c.x - 40, y: c.y + 104 * zoom };
      })()
    : project(f, { x: 70, y: 330 });
  label(ctx, 'PACIFIC OCEAN', pacificAt, {
    font: `italic 300 ${px(13 * zoom)}px ${fonts.body}`,
    color: oceanColor,
    spacing: 5 * zoom,
    angle: f.portrait ? 0 : f.rot,
  });

  const cortezAt = project(f, f.portrait ? { x: 318, y: 300 } : { x: 238, y: 172 });
  label(ctx, 'Sea of Cortez', cortezAt, {
    font: `italic 300 ${px((f.portrait ? 13 : 12) * zoom)}px ${fonts.body}`,
    color: oceanColor,
    spacing: 1.5 * zoom,
    angle: along,
  });

  if (!f.portrait) {
    const mexicoAt = project(f, { x: 560, y: 470 });
    label(ctx, 'MÉXICO', mexicoAt, {
      font: `400 ${px(14 * zoom)}px ${fonts.body}`,
      color: 'rgba(232, 220, 190, 0.55)',
      spacing: 9 * zoom,
      angle: f.rot,
    });
  }

  // Cabo San Lucas, just off the beacon.
  const cabo = project(f, CABO);
  const dx = f.portrait ? -14 : 22;
  const dy = f.portrait ? 40 : 30;
  label(ctx, 'CABO SAN LUCAS', { x: cabo.x + dx, y: cabo.y + dy }, {
    font: `500 ${px(12.5 * zoom)}px ${fonts.body}`,
    color: 'rgba(247, 241, 228, 0.95)',
    spacing: 3.2 * zoom,
    align: f.portrait ? 'center' : 'left',
  });
  label(ctx, 'Baja California Sur', { x: cabo.x + dx, y: cabo.y + dy + 17 * zoom }, {
    font: `italic 300 ${px(12 * zoom)}px ${fonts.body}`,
    color: 'rgba(228, 214, 184, 0.72)',
    spacing: 0.6 * zoom,
    align: f.portrait ? 'center' : 'left',
  });
}
