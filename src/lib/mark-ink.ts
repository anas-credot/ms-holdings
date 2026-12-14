import { markPaths } from "@/components/brand/logo";

type P = { x: number; y: number };

const W = 1024;
const H = 512;
const PAD = 32;
const MARK = { w: 659, h: 219 };
const LIFT = 70;
const STEPS = 420;
const LETTERS = [
  { d: markPaths[1], tip: { x: 551, y: 107 } },
  { d: markPaths[0], tip: { x: 658.29, y: 66.06 } },
];

const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);

function along(pts: P[], n: number) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + dist(pts[i - 1], pts[i]));
  const total = acc[acc.length - 1];
  const out: P[] = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = (total * i) / n;
    while (j < pts.length - 2 && acc[j + 1] < s) j++;
    const f = Math.min(1, (s - acc[j]) / (acc[j + 1] - acc[j] || 1));
    out.push({ x: pts[j].x + (pts[j + 1].x - pts[j].x) * f, y: pts[j].y + (pts[j + 1].y - pts[j].y) * f });
  }
  return out;
}

function outline(d: string) {
  const pts: P[] = [];
  let at: P = { x: 0, y: 0 };
  for (const [, cmd, args] of d.matchAll(/([MCZ])([^MCZ]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) ?? []).map(Number);
    if (cmd === "M") {
      if (pts.length) break;
      at = { x: n[0], y: n[1] };
      pts.push(at);
    }
    for (let i = 0; cmd === "C" && i + 5 < n.length; i += 6) {
      const [x1, y1, x2, y2, x, y] = n.slice(i, i + 6);
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const m = 1 - t;
        pts.push({
          x: m * m * m * at.x + 3 * m * m * t * x1 + 3 * m * t * t * x2 + t * t * t * x,
          y: m * m * m * at.y + 3 * m * m * t * y1 + 3 * m * t * t * y2 + t * t * t * y,
        });
      }
      at = { x, y };
    }
  }
  return pts;
}

function spine(d: string, tip: P) {
  const pts = outline(d);
  const t = pts.reduce((best, p, i) => (dist(p, tip) < dist(pts[best], tip) ? i : best), 0);
  const a = along(pts.slice(0, t + 1), STEPS);
  const b = along(pts.slice(t).reverse(), STEPS);
  return a.map((p, i) => ({ x: (p.x + b[i].x) / 2, y: (p.y + b[i].y) / 2, w: dist(p, b[i]) }));
}

export function inkMap() {
  const spines = LETTERS.map(({ d, tip }) => spine(d, tip));
  const lengths = spines.map((s) => s.reduce((sum, p, i) => sum + (i ? dist(s[i - 1], p) : 0), 0));
  const total = lengths.reduce((a, b) => a + b) + LIFT * (spines.length - 1);
  const canvas = document.createElement("canvas");
  const layer = document.createElement("canvas");
  canvas.width = layer.width = W;
  canvas.height = layer.height = H;
  const ctx = canvas.getContext("2d");
  const lc = layer.getContext("2d");
  if (!ctx || !lc) return canvas;
  const scale = (W - PAD * 2) / MARK.w;
  let offset = 0;

  spines.forEach((s, li) => {
    const u = [offset];
    for (let i = 1; i < s.length; i++) u.push(u[i - 1] + dist(s[i - 1], s[i]));
    lc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = "source-over";
    lc.clearRect(0, 0, W, H);
    lc.setTransform(scale, 0, 0, scale, PAD, (H - MARK.h * scale) / 2);
    lc.lineCap = "round";
    for (let i = s.length - 1; i > 0; i--) {
      lc.strokeStyle = `rgb(${Math.round((u[i] / total) * 255)},255,0)`;
      lc.lineWidth = Math.max(s[i].w, s[i - 1].w) + 12;
      lc.beginPath();
      lc.moveTo(s[i - 1].x, s[i - 1].y);
      lc.lineTo(s[i].x, s[i].y);
      lc.stroke();
    }
    lc.globalCompositeOperation = "destination-in";
    lc.fill(new Path2D(LETTERS[li].d));
    ctx.drawImage(layer, 0, 0);
    offset += lengths[li] + LIFT;
  });

  ctx.globalCompositeOperation = "destination-over";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  return canvas;
}
