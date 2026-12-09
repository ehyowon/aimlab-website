/**
 * Generated scientific illustrations.
 *
 * These deterministic SVG figures are AIM Lab's default imagery: they are
 * drawn at build time from simple imaging models (a synthetic brain phantom,
 * radial k-space sampling, relaxation curves, fibre streamlines, a network
 * feeding a signal model). They are illustrative only and never present
 * real data. Replace them with real figures by setting `image` in content.
 */

export type VisualKind = 'kspace' | 'relaxation' | 'fibers' | 'network' | 'voxels';

const NAVY = '#0b1f3a';
const NAVY_500 = '#4a6487';
const TEAL = '#3b7781';
const LINE = '#c4c0b6';

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* Synthetic axial brain phantom (T1-weighted look)                     */
/* ------------------------------------------------------------------ */
function smoothNoise(seed: number) {
  const rand = rng(seed);
  const terms = Array.from({ length: 6 }, (_, k) => ({
    fx: (rand() - 0.5) * (4 + k * 3),
    fy: (rand() - 0.5) * (4 + k * 3),
    ph: rand() * Math.PI * 2,
    a: 1 / (k + 1.5),
  }));
  return (x: number, y: number) => terms.reduce((acc, t) => acc + t.a * Math.sin(t.fx * x + t.fy * y + t.ph), 0);
}
const field = smoothNoise(11);
const folds = smoothNoise(23);

function phantom(x: number, y: number): number {
  // x, y in [-1, 1]; returns intensity in [0, 1]
  const th = Math.atan2(y, x);
  const r = Math.hypot(x / 0.8, y / 0.97);
  if (r > 1.0) return 0;
  if (r > 0.955) return 0.62; // scalp
  if (r > 0.925) return 0.08; // skull
  const cortex = 0.9 + 0.012 * Math.sin(7 * th) + 0.01 * folds(x * 3, y * 3);
  if (r > cortex) return 0.12; // CSF
  const depth = cortex - r;
  // sulci: thin dark channels penetrating the cortex
  const sulc = Math.sin(19 * th + 2.2 * folds(x * 2, y * 2));
  const sulcDepth = 0.06 + 0.07 * (0.5 + 0.5 * Math.sin(5 * th + 1));
  if (Math.abs(sulc) < 0.22 && depth < sulcDepth) return 0.16;
  // interhemispheric fissure
  if (Math.abs(x + 0.01 * Math.sin(y * 6)) < 0.016 && (y < -0.18 || y > 0.55)) return 0.12;
  // ventricles: two crescents
  const vy = (y + 0.02) / 0.32;
  const vxo = 0.085 - 0.03 * vy + 0.05 * vy * vy;
  if (Math.abs(vy) < 1 && Math.abs(Math.abs(x) - vxo) < 0.045 * Math.sqrt(1 - vy * vy)) return 0.1;
  // grey-matter ribbon
  const ribbon = 0.055 + 0.02 * folds(x * 4 + 1, y * 4);
  let v = depth < ribbon ? 0.52 : 0.8;
  // deep grey nuclei (thalamus / basal ganglia)
  const nl = Math.hypot((Math.abs(x) - 0.2) / 0.07, (y - 0.05) / 0.1);
  if (nl < 1) v = 0.6;
  // smooth bias field
  return Math.max(0, Math.min(1, v + 0.06 * field(x * 2, y * 2)));
}

/** Hero figure: fine voxels on the left, coarse acquisition on the right. */
export function voxelSlice({ cols = 64, rows = 76, split = 0.64, seed = 7, coarse = 4 } = {}): string {
  const rand = rng(seed);
  const cell = 6;
  const W = cols * cell;
  const H = rows * cell;
  const levels = 12;
  const paths: string[][] = Array.from({ length: levels }, () => []);
  const splitCol = Math.round(cols * split);

  const sample = (cx: number, cy: number) => phantom((cx / cols) * 2 - 1, (cy / rows) * 2 - 1);

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < splitCol; i++) {
      let v = sample(i + 0.5, j + 0.5);
      if (v <= 0) continue;
      v = Math.min(1, Math.max(0, v + (rand() - 0.5) * 0.06));
      const l = Math.min(levels - 1, Math.round(v * (levels - 1)));
      if (l === 0) continue;
      paths[l]!.push(`M${i * cell} ${j * cell}h${cell - 1}v${cell - 1}h-${cell - 1}z`);
    }
  }
  // coarse region (lower resolution, as if not yet reconstructed)
  for (let j = 0; j < rows; j += coarse) {
    for (let i = splitCol; i < cols; i += coarse) {
      let acc = 0;
      let n = 0;
      for (let dj = 0; dj < coarse; dj++)
        for (let di = 0; di < coarse; di++) {
          if (i + di >= cols || j + dj >= rows) continue;
          acc += sample(i + di + 0.5, j + dj + 0.5);
          n++;
        }
      const v = n ? acc / n : 0;
      const l = Math.min(levels - 1, Math.round(v * (levels - 1)));
      if (l === 0) continue;
      const w = Math.min(coarse, cols - i) * cell - 1;
      const h = Math.min(coarse, rows - j) * cell - 1;
      paths[l]!.push(`M${i * cell} ${j * cell}h${w}v${h}h-${w}z`);
    }
  }

  const body = paths
    .map((p, l) => (p.length ? `<path d="${p.join('')}" fill="${NAVY}" fill-opacity="${r2(0.06 + (l / (levels - 1)) * 0.9)}"/>` : ''))
    .join('');
  const sx = splitCol * cell - 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-24 -24 ${W + 48} ${H + 48}" role="img" aria-hidden="true" focusable="false">
<g>${body}</g>
<line x1="${sx}" y1="-12" x2="${sx}" y2="${H + 12}" stroke="${TEAL}" stroke-width="1.5"/>
<path d="M${sx - 5} -12h10M${sx - 5} ${H + 12}h10" stroke="${TEAL}" stroke-width="1.5"/>
<g fill="none" stroke="${LINE}" stroke-width="1">
<path d="M-24 -6V-24H-6M${W + 6} -24H${W + 24}V-6M${W + 24} ${H + 6}V${H + 24}H${W + 6}M-6 ${H + 24}H-24V${H + 6}"/>
</g>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Card illustrations (400 × 300)                                       */
/* ------------------------------------------------------------------ */
function frame(inner: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true" focusable="false">${inner}</svg>`;
}

function kspace(seed: number): string {
  const rand = rng(seed);
  const cx = 200, cy = 150;
  const spokes = 34;
  let out = '';
  for (let r = 30; r <= 210; r += 30) out += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LINE}" stroke-width="0.6"/>`;
  for (let s = 0; s < spokes; s++) {
    const a = (s / spokes) * Math.PI + seed * 0.01;
    const dx = Math.cos(a), dy = Math.sin(a);
    out += `<line x1="${r2(cx - dx * 230)}" y1="${r2(cy - dy * 230)}" x2="${r2(cx + dx * 230)}" y2="${r2(cy + dy * 230)}" stroke="${NAVY}" stroke-opacity="${r2(0.1 + 0.25 * rand())}" stroke-width="0.7"/>`;
    for (let k = -220; k <= 220; k += 9) {
      const d = Math.abs(k);
      if (rand() > Math.exp(-d / 90) + 0.06) continue;
      const rad = r2(Math.max(0.7, 2.6 - d / 70));
      out += `<circle cx="${r2(cx + dx * k)}" cy="${r2(cy + dy * k)}" r="${rad}" fill="${d < 40 ? TEAL : NAVY}" fill-opacity="${r2(0.35 + 0.6 * Math.exp(-d / 120))}"/>`;
    }
  }
  return frame(out);
}

function relaxation(): string {
  let out = '';
  const x0 = 46, x1 = 372, y0 = 252, y1 = 40;
  out += `<path d="M${x0} ${y1}V${y0}H${x1}" fill="none" stroke="${NAVY}" stroke-opacity="0.55" stroke-width="1"/>`;
  for (let i = 1; i <= 6; i++) {
    const x = x0 + ((x1 - x0) / 6) * i;
    out += `<line x1="${x}" y1="${y0}" x2="${x}" y2="${y0 + 5}" stroke="${NAVY}" stroke-opacity="0.5"/>`;
    out += `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y0}" stroke="${LINE}" stroke-width="0.5" stroke-dasharray="2 3"/>`;
  }
  const taus = [0.12, 0.22, 0.38, 0.62, 1.0];
  taus.forEach((tau, idx) => {
    // T2 decay
    let d = '';
    let recov = '';
    for (let k = 0; k <= 80; k++) {
      const t = k / 80;
      const x = x0 + t * (x1 - x0);
      const yd = y0 - (y0 - y1) * Math.exp(-t / tau);
      const yr = y0 - (y0 - y1) * 0.92 * (1 - Math.exp(-t / (tau * 0.9)));
      d += `${k ? 'L' : 'M'}${r2(x)} ${r2(yd)}`;
      recov += `${k ? 'L' : 'M'}${r2(x)} ${r2(yr)}`;
    }
    const op = r2(0.3 + idx * 0.15);
    out += `<path d="${d}" fill="none" stroke="${NAVY}" stroke-opacity="${op}" stroke-width="1.4"/>`;
    out += `<path d="${recov}" fill="none" stroke="${TEAL}" stroke-opacity="${op}" stroke-width="1.2" stroke-dasharray="${idx % 2 ? '0' : '4 3'}"/>`;
    [0.08, 0.2, 0.36, 0.56, 0.8].forEach((t) => {
      const x = x0 + t * (x1 - x0);
      const y = y0 - (y0 - y1) * Math.exp(-t / tau);
      out += `<rect x="${r2(x - 2.5)}" y="${r2(y - 2.5)}" width="5" height="5" fill="${NAVY}" fill-opacity="${op}"/>`;
    });
  });
  return frame(out);
}

function fibers(seed: number): string {
  const rand = rng(seed);
  let out = '';
  const n = 38;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const spread = 70 + 90 * t;
    const lift = 40 + 120 * Math.sin(t * Math.PI * 0.9);
    const x0 = 200 - spread - 40 * rand();
    const x3 = 200 + spread + 40 * rand();
    const y0 = 250 - 30 * rand();
    const y3 = 250 - 30 * rand();
    const c1x = 200 - spread * 0.55, c2x = 200 + spread * 0.55;
    const cy = 250 - lift - 20 * rand();
    const col = t < 0.35 ? TEAL : t < 0.7 ? NAVY_500 : NAVY;
    out += `<path d="M${r2(x0)} ${r2(y0)}C${r2(c1x)} ${r2(cy)} ${r2(c2x)} ${r2(cy)} ${r2(x3)} ${r2(y3)}" fill="none" stroke="${col}" stroke-opacity="${r2(0.25 + 0.5 * rand())}" stroke-width="${r2(0.6 + rand() * 1.1)}" stroke-linecap="round"/>`;
  }
  // a few short crossing fibres
  for (let i = 0; i < 14; i++) {
    const x = 120 + rand() * 160;
    out += `<path d="M${r2(x)} 290C${r2(x + 10)} 220 ${r2(x - 10)} 150 ${r2(x + 4)} ${r2(40 + rand() * 40)}" fill="none" stroke="${NAVY}" stroke-opacity="0.12" stroke-width="0.8"/>`;
  }
  return frame(out);
}

function network(seed: number): string {
  const rand = rng(seed);
  const layers = [5, 7, 7, 4];
  const xs = [52, 128, 204, 272];
  const pts: [number, number][][] = layers.map((n, li) =>
    Array.from({ length: n }, (_, k) => [xs[li]!, 150 + (k - (n - 1) / 2) * (li === 0 || li === 3 ? 38 : 30)] as [number, number]),
  );
  let out = '';
  for (let li = 0; li < pts.length - 1; li++)
    for (const a of pts[li]!)
      for (const b of pts[li + 1]!)
        out += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${NAVY}" stroke-opacity="${r2(0.06 + rand() * 0.2)}" stroke-width="0.7"/>`;
  pts.forEach((layer, li) =>
    layer.forEach(([x, y]) => {
      out += `<circle cx="${x}" cy="${y}" r="${li === 3 ? 4.5 : 4}" fill="${li === 3 ? TEAL : '#faf9f6'}" stroke="${li === 3 ? TEAL : NAVY}" stroke-width="1.1"/>`;
    }),
  );
  // physics / signal model block
  out += `<rect x="300" y="86" width="78" height="128" fill="none" stroke="${TEAL}" stroke-width="1"/>`;
  let d = '';
  for (let k = 0; k <= 40; k++) {
    const t = k / 40;
    const x = 308 + t * 62;
    const y = 200 - 100 * Math.exp(-t * 2.6) * (0.75 + 0.25 * Math.cos(t * 16));
    d += `${k ? 'L' : 'M'}${r2(x)} ${r2(y)}`;
  }
  out += `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="1.3"/>`;
  for (const [x, y] of pts[3]!) out += `<line x1="${x + 5}" y1="${y}" x2="300" y2="${y}" stroke="${TEAL}" stroke-opacity="0.6" stroke-width="0.8"/>`;
  return frame(out);
}

function voxelsCard(seed: number): string {
  const svg = voxelSlice({ cols: 40, rows: 48, split: 0.55, seed, coarse: 3 });
  // Re-frame into the 400 × 300 card with paper margins.
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const W = 40 * 6 + 48, H = 48 * 6 + 48;
  const s = Math.min(380 / W, 290 / H);
  return frame(`<g transform="translate(${r2(200 - (W * s) / 2 + 24 * s)} ${r2(150 - (H * s) / 2 + 24 * s)}) scale(${r2(s)})">${inner}</g>`);
}

export function visual(kind: VisualKind, seed = 3): string {
  switch (kind) {
    case 'kspace': return kspace(seed);
    case 'relaxation': return relaxation();
    case 'fibers': return fibers(seed);
    case 'network': return network(seed);
    case 'voxels':
    default: return voxelsCard(seed);
  }
}
