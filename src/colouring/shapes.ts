/** Small helpers that turn simple shapes into SVG path data for colouring regions (200 × 200 canvas). */
const n = (v: number) => Math.round(v * 10) / 10;

export const rect = (x: number, y: number, w: number, h: number) => 'M' + n(x) + ' ' + n(y) + ' h' + n(w) + ' v' + n(h) + ' h' + n(-w) + ' Z';

export function rrect(x: number, y: number, w: number, h: number, r: number): string {
  return (
    'M' + n(x + r) + ' ' + n(y) + ' H' + n(x + w - r) + ' Q' + n(x + w) + ' ' + n(y) + ' ' + n(x + w) + ' ' + n(y + r) +
    ' V' + n(y + h - r) + ' Q' + n(x + w) + ' ' + n(y + h) + ' ' + n(x + w - r) + ' ' + n(y + h) +
    ' H' + n(x + r) + ' Q' + n(x) + ' ' + n(y + h) + ' ' + n(x) + ' ' + n(y + h - r) +
    ' V' + n(y + r) + ' Q' + n(x) + ' ' + n(y) + ' ' + n(x + r) + ' ' + n(y) + ' Z'
  );
}

export const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  'M' + n(cx - rx) + ' ' + n(cy) + ' A' + n(rx) + ' ' + n(ry) + ' 0 1 0 ' + n(cx + rx) + ' ' + n(cy) + ' A' + n(rx) + ' ' + n(ry) + ' 0 1 0 ' + n(cx - rx) + ' ' + n(cy) + ' Z';

export const circle = (cx: number, cy: number, r: number) => ellipse(cx, cy, r, r);

export const poly = (points: [number, number][]) => 'M' + points.map(([x, y]) => n(x) + ' ' + n(y)).join(' L') + ' Z';

export function star(cx: number, cy: number, outer: number, inner: number, points = 5, rotate = -90): string {
  const pts: [number, number][] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((rotate + (i * 180) / points) * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return poly(pts);
}

/** A ring (donut) as one region, filled with the even-odd rule. */
export const ring = (cx: number, cy: number, r1: number, r2: number) => circle(cx, cy, r1) + ' ' + circle(cx, cy, r2);

/** A plain Latin cross centred at cx, with the bar a third of the way down. */
export const cross = (cx: number, top: number, h: number, w: number, t: number) =>
  poly([
    [cx - t / 2, top], [cx + t / 2, top], [cx + t / 2, top + h / 3 - t / 2], [cx + w / 2, top + h / 3 - t / 2],
    [cx + w / 2, top + h / 3 + t / 2], [cx + t / 2, top + h / 3 + t / 2], [cx + t / 2, top + h], [cx - t / 2, top + h],
    [cx - t / 2, top + h / 3 + t / 2], [cx - w / 2, top + h / 3 + t / 2], [cx - w / 2, top + h / 3 - t / 2], [cx - t / 2, top + h / 3 - t / 2],
  ]);

export const BACKGROUND = rect(0, 0, 200, 200);
