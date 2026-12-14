const TAU = Math.PI * 2;
const RINGS = [1.25, 2.45, 3.7];
const BAND_SPIN = [-0.078, 0.006, -0.05];
const NODE_SPIN = [0.122, -0.13, 0.038];
const NODE_AT = [0.4, 2.1, 4.2];
const SIZES = [
  [0.9, 1.6],
  [0.6, 1.2],
  [0.5, 1],
  [0.6, 1.3],
];
const HUBS = [-62, -8, 38, 104, 152, 212].map((d) => (d * Math.PI) / 180);
const HUB_R = 5.05;
const SPIN = 0.028;
const ANCHORS = [210, 328, 152, -62].map((d) => (d * Math.PI) / 180);
const TAN = Math.tan((16 * Math.PI) / 180);
const INTRO = 2.6;

type Particles = {
  n: number;
  g: Uint8Array;
  a: Float32Array;
  r: Float32Array;
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  s: Float32Array;
  p: Float32Array;
  sx: Float32Array;
  sy: Float32Array;
  sz: Float32Array;
};

type Pulse = { kind: number; at: number; t0: number; life: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => v * v * (3 - 2 * v);
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2);

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sprite(size: number, alpha: (d: number) => number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) / size;
      const i = (y * size + x) * 4;
      image.data[i] = image.data[i + 1] = image.data[i + 2] = 255;
      image.data[i + 3] = Math.round(clamp(alpha(d)) * 255);
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function build(wide: boolean) {
  const rand = random(7);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(TAU * rand());
  const bands = wide ? [60, 300, 620] : [36, 180, 360];
  const cluster = wide ? 110 : 50;
  const n = bands[0] + bands[1] + bands[2] + cluster * HUBS.length;
  const f = () => new Float32Array(n);
  const o: Particles = {
    n,
    g: new Uint8Array(n),
    a: f(),
    r: f(),
    x: f(),
    y: f(),
    z: f(),
    s: f(),
    p: f(),
    sx: f(),
    sy: f(),
    sz: f(),
  };
  let k = 0;
  const add = (g: number, a: number, r: number, x: number, y: number, z: number, cx: number, cz: number) => {
    const [lo, hi] = SIZES[Math.min(g, 3)];
    const out = 2.4 + rand() * 2.2;
    o.g[k] = g;
    o.a[k] = a;
    o.r[k] = r;
    o.x[k] = x;
    o.y[k] = y;
    o.z[k] = z;
    o.s[k] = lo + rand() * (hi - lo);
    o.p[k] = rand();
    o.sx[k] = cx * out + gauss() * 2;
    o.sy[k] = 3 + gauss() * 3;
    o.sz[k] = cz * out + gauss() * 2;
    k++;
  };
  bands.forEach((count, i) => {
    for (let j = 0; j < count; j++) {
      const a = rand() * TAU;
      const r = RINGS[i] + gauss() * 0.075 * (i + 1);
      add(i, a, r, 0, gauss() * 0.045 * (i + 1), 0, Math.cos(a) * r, Math.sin(a) * r);
    }
  });
  HUBS.forEach((at, h) => {
    for (let j = 0; j < cluster; j++)
      add(3 + h, 0, 0, gauss() * 0.32, gauss() * 0.26, gauss() * 0.32, Math.cos(at) * HUB_R, Math.sin(at) * HUB_R);
  });
  const pulses: Pulse[] = Array.from({ length: 14 }, (_, i) => ({
    kind: i < 6 ? 0 : 1,
    at: i < 6 ? i : rand() * TAU,
    t0: -rand() * 3,
    life: 2.2 + rand() * 1.6,
  }));
  return { particles: o, pulses, rand };
}

export function reachOrbit(
  orbit: HTMLElement,
  stage: HTMLElement,
  canvas: HTMLCanvasElement,
  pills: HTMLElement[],
  card: HTMLElement,
  onPick: (i: number) => void,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { stop: () => {}, select: () => {} };
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const wideQuery = matchMedia("(min-width: 48rem)");
  const list = pills[0].parentElement ?? orbit;
  const tile = stage.querySelector<HTMLElement>(".home-reach-core");
  const dot = sprite(64, (d) => smooth(clamp(1 - d * 2)) ** 2 * 1.4);
  const glow = sprite(128, (d) => (d < 0.125 ? 1 - (d / 0.125) * 0.65 : 0.35 * clamp(1 - (d - 0.125) / 0.375)));

  let wide = wideQuery.matches;
  let { particles, pulses, rand } = build(wide);
  let W = 0;
  let H = 0;
  let F = 1;
  let t = 0;
  let intro = reduced ? 1 : 0;
  let raf = 0;
  let last = 0;
  let visible = false;
  let client: { x: number; y: number } | null = null;
  let pointer: { x: number; y: number } | null = null;
  let pillHot = -1;
  let stageHot = -1;
  let hot = -1;
  let selected = -1;
  const block = [0, 0, 0, 0];
  let lo = 16;
  let hi = 0;
  let core = 0;
  let shift = 0;
  let offset = "";
  let cx = 0;
  let mx = 0;
  let my = 0;
  let placed = false;
  const em = [1, 1, 1, 1];
  const sizes = pills.map(() => [0, 0]);
  const pos = pills.map(() => [0, 0]);
  const want = pills.map(() => [0, 0]);
  const ring = new Float32Array(121 * 3);

  const C = [0, 0, 0];
  const fw = [0, 0, 0];
  const rt = [0, 0, 0];
  const up = [0, 0, 0];
  const P = [0, 0, 0];
  let near = 9;
  let far = 24;

  const camera = (e: number) => {
    const [y0, z0] = wide ? [6.1, 9.4] : [11.2, 12.825];
    const dist = Math.hypot(y0, z0);
    const elev = Math.atan2(y0, z0);
    const d = dist * (1 + 0.757 * (1 - e));
    const el = elev - (8.2 * Math.PI * (1 - e)) / 180;
    C[0] = mx * 1.4 * e;
    C[1] = Math.sin(el) * d - my * 0.8 * e;
    C[2] = Math.cos(el) * d;
    const len = Math.hypot(C[0], C[1], C[2]);
    fw[0] = -C[0] / len;
    fw[1] = -C[1] / len;
    fw[2] = -C[2] / len;
    const rl = Math.hypot(fw[2], fw[0]);
    rt[0] = -fw[2] / rl;
    rt[1] = 0;
    rt[2] = fw[0] / rl;
    up[0] = rt[1] * fw[2] - rt[2] * fw[1];
    up[1] = rt[2] * fw[0] - rt[0] * fw[2];
    up[2] = rt[0] * fw[1] - rt[1] * fw[0];
    near = dist - 2.2;
    far = dist + 12.8;
    F = Math.min((0.5 * H) / TAN, (0.88 * W * dist) / (2 * RINGS[2]));
  };

  const project = (x: number, y: number, z: number) => {
    const dx = x - C[0];
    const dy = y - C[1];
    const dz = z - C[2];
    const cz = dx * fw[0] + dy * fw[1] + dz * fw[2];
    P[0] = cx + (F * (dx * rt[0] + dy * rt[1] + dz * rt[2])) / cz;
    P[1] = H / 2 - (F * (dx * up[0] + dy * up[1] + dz * up[2])) / cz;
    P[2] = cz;
    return cz > 0.5;
  };

  const fog = (cz: number) => clamp((far - cz) / (far - near));

  const hubY = (h: number) => (h % 2 ? 0.5 : -0.32) + (reduced ? 0 : Math.sin(0.7 * t + h) * 0.07);

  const hit = (px: number, py: number) => {
    const dx = fw[0] * F + rt[0] * (px - cx) + up[0] * (H / 2 - py);
    const dy = fw[1] * F + rt[1] * (px - cx) + up[1] * (H / 2 - py);
    const dz = fw[2] * F + rt[2] * (px - cx) + up[2] * (H / 2 - py);
    if (dy >= 0) return -1;
    for (let h = 0; h < HUBS.length; h++) {
      const s = (hubY(h) - C[1]) / dy;
      const a = HUBS[h] - SPIN * t;
      if (Math.hypot(C[0] + dx * s - Math.cos(a) * HUB_R, C[2] + dz * s - Math.sin(a) * HUB_R) < 0.8) return 3;
    }
    const s = -C[1] / dy;
    const r = Math.hypot(C[0] + dx * s, C[2] + dz * s);
    return r < 1.85 ? 0 : r < 3.075 ? 1 : r < 4.325 ? 2 : -1;
  };

  const inX = (x: number, w: number) => x - w / 2 >= lo - 0.5 && x + w / 2 <= hi + 0.5;
  const inY = (y: number, h: number) => y - h / 2 >= 15.5 && y + h / 2 <= H - 15.5;
  const clear = (x: number, y: number, w: number, h: number, b: number[]) =>
    x + w / 2 + 7.5 <= b[0] || x - w / 2 - 7.5 >= b[2] || y + h / 2 + 7.5 <= b[1] || y - h / 2 - 7.5 >= b[3];

  const out = (q: number[], w: number, h: number, box: number[], boxes: number[][]) => {
    if (clear(q[0], q[1], w, h, box)) return false;
    const d = [
      box[0] - 8 - w / 2 - q[0],
      box[2] + 8 + w / 2 - q[0],
      box[1] - 8 - h / 2 - q[1],
      box[3] + 8 + h / 2 - q[1],
    ];
    let best = 0;
    let cost = Infinity;
    d.forEach((m, i) => {
      const x = i < 2 ? q[0] + m : q[0];
      const y = i < 2 ? q[1] : q[1] + m;
      const free = boxes.every((b) => b === box || clear(x, y, w, h, b) || !clear(q[0], q[1], w, h, b));
      const c = Math.abs(m) + (inX(x, w) && inY(y, h) ? 0 : 1e6) + (free ? 0 : 1e4);
      if (c < cost) {
        cost = c;
        best = i;
      }
    });
    q[best < 2 ? 0 : 1] += d[best];
    return true;
  };

  const fit = (q: number[], w: number, h: number) => {
    q[0] = clamp(q[0], lo + w / 2, hi - w / 2);
    q[1] = clamp(q[1], 16 + h / 2, H - 16 - h / 2);
  };

  const draw = (dt: number) => {
    const e = ease(clamp(intro));
    const k = placed && dt ? Math.min(1, dt * 9) : 1;
    shift += ((wide && selected >= 0 ? Math.max(0, W / 2 + core / 2 + 24 - block[0]) : 0) - shift) * k;
    cx = W / 2 - shift;
    const moved = `${shift.toFixed(1)}px`;
    if (moved !== offset) {
      offset = moved;
      stage.style.setProperty("--shift", moved);
    }
    camera(e);
    const over = pointer && pillHot < 0 ? hit(pointer.x, pointer.y) : -1;
    if (over !== stageHot) {
      stageHot = over;
      stage.toggleAttribute("data-cursor-link", over >= 0);
    }
    const next = pillHot >= 0 ? pillHot : over;
    if (next !== hot) {
      hot = next;
      pills.forEach((pill, i) => pill.toggleAttribute("data-hot", i === hot));
    }
    const focus = hot >= 0 ? hot : selected;
    for (let i = 0; i < 4; i++) {
      const target = focus < 0 ? 1 : i === focus ? 1.6 : 0.4;
      em[i] = dt ? em[i] + (target - em[i]) * Math.min(1, dt * 6) : target;
    }
    const appear = clamp(e * 2);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";

    project(0, 0, 0);
    const halo = (2.6 * F) / P[2];
    ctx.globalAlpha = (0.18 + 0.06 * Math.sin(0.9 * t)) * appear;
    ctx.drawImage(glow, P[0] - halo / 2, P[1] - halo / 2, halo, halo);

    RINGS.forEach((R, i) => {
      for (let j = 0; j <= 120; j++) {
        const a = (j / 120) * TAU;
        project(Math.cos(a) * R, 0, Math.sin(a) * R);
        ring[j * 3] = P[0];
        ring[j * 3 + 1] = P[1];
        ring[j * 3 + 2] = P[2];
      }
      for (const [tube, alpha] of [
        [0.12, 0.035 * em[i]],
        [0.015, 0.42 * em[i]],
      ]) {
        for (let c = 0; c < 120; c += 5) {
          const cz = ring[(c + 2) * 3 + 2];
          ctx.globalAlpha = clamp(alpha * fog(cz) * appear);
          ctx.lineWidth = Math.max(0.6, (tube * F) / cz);
          ctx.strokeStyle = "#fff";
          ctx.beginPath();
          ctx.moveTo(ring[c * 3], ring[c * 3 + 1]);
          for (let j = c + 1; j <= c + 5; j++) ctx.lineTo(ring[j * 3], ring[j * 3 + 1]);
          ctx.stroke();
        }
      }
    });

    ctx.lineWidth = 1;
    HUBS.forEach((at, h) => {
      const a = at - SPIN * t;
      const y = hubY(h);
      if (!project(Math.cos(a) * HUB_R, y, Math.sin(a) * HUB_R)) return;
      const [hx, hy, hz] = P;
      project(Math.cos(a) * RINGS[2], 0, Math.sin(a) * RINGS[2]);
      ctx.globalAlpha = Math.min(0.55, 0.18 * em[3]) * fog(hz) * appear;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(P[0], P[1]);
      ctx.stroke();
      const g = (0.45 * F) / hz;
      ctx.globalAlpha = Math.min(1, 0.3 * em[3]) * fog(hz) * appear;
      ctx.drawImage(glow, hx - g / 2, hy - g / 2, g, g);
      ctx.globalAlpha = fog(hz) * appear;
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(hx, hy, (0.035 * F) / hz, 0, TAU);
      ctx.fill();
    });

    const { n, g, a, r, x, y, z, s, p, sx, sy, sz } = particles;
    for (let k = 0; k < n; k++) {
      const grp = g[k];
      let px: number;
      let py: number;
      let pz: number;
      if (grp < 3) {
        const an = a[k] + BAND_SPIN[grp] * t;
        px = Math.cos(an) * r[k];
        py = y[k];
        pz = Math.sin(an) * r[k];
      } else {
        const an = HUBS[grp - 3] - SPIN * t;
        px = Math.cos(an) * HUB_R + x[k];
        py = hubY(grp - 3) + y[k];
        pz = Math.sin(an) * HUB_R + z[k];
      }
      if (e < 1) {
        const m = smooth(clamp(e * 1.25 - p[k] * 0.25));
        px = sx[k] + (px - sx[k]) * m;
        py = sy[k] + (py - sy[k]) * m;
        pz = sz[k] + (pz - sz[k]) * m;
      }
      if (!project(px, py, pz)) continue;
      const base = grp < 3 ? 0.85 * Math.min(1.3, em[grp]) : 0.7 * Math.min(1.3, em[3]);
      const alpha = base * (0.62 + 0.38 * Math.sin(1.4 * t + TAU * p[k])) * fog(P[2]);
      if (alpha < 0.02) continue;
      const size = (s[k] * 30) / P[2];
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.drawImage(dot, P[0] - size / 2, P[1] - size / 2, size, size);
    }

    RINGS.forEach((R, i) => {
      const an = NODE_AT[i] + NODE_SPIN[i] * t;
      project(Math.cos(an) * R, 0, Math.sin(an) * R);
      const [nx, ny, nz] = P;
      const g2 = (0.55 * F) / nz;
      ctx.globalAlpha = Math.min(1, 0.35 * em[i]) * fog(nz) * appear;
      ctx.drawImage(glow, nx - g2 / 2, ny - g2 / 2, g2, g2);
      ctx.globalAlpha = fog(nz) * appear;
      ctx.beginPath();
      ctx.arc(nx, ny, (0.045 * F) / nz, 0, TAU);
      ctx.fill();
    });

    if (!reduced) {
      for (const pulse of pulses) {
        let u = (t - pulse.t0) / pulse.life;
        if (u >= 1) {
          pulse.t0 = t;
          pulse.life = 2.2 + rand() * 1.6;
          if (pulse.kind) pulse.at = rand() * TAU;
          else pulse.at = Math.floor(rand() * HUBS.length);
          u = 0;
        }
        if (u < 0) continue;
        if (pulse.kind) {
          const rr = 3.75 + (0.69 - 3.75) * u;
          project(Math.cos(pulse.at) * rr, Math.sin(Math.PI * u) * 0.35, Math.sin(pulse.at) * rr);
        } else {
          const an = HUBS[pulse.at] - SPIN * t;
          const rr = HUB_R + (RINGS[2] - HUB_R) * u;
          project(Math.cos(an) * rr, hubY(pulse.at) * (1 - u), Math.sin(an) * rr);
        }
        const size = (2.6 * 16) / P[2] + 1.2;
        ctx.globalAlpha = Math.sin(Math.PI * u) * appear * appear;
        ctx.drawImage(dot, P[0] - size, P[1] - size, size * 2, size * 2);
      }
    }
    ctx.globalAlpha = 1;

    if (!wide) return;
    const reach = placed && dt ? dt * 360 : Infinity;
    want.forEach((q, i) => {
      if (i < 3) {
        const an = ANCHORS[i] - SPIN * t;
        project(Math.cos(an) * RINGS[i], 0.3, Math.sin(an) * RINGS[i]);
      } else {
        const an = ANCHORS[3] - SPIN * t;
        project(Math.cos(an) * HUB_R, hubY(0) + 0.5, Math.sin(an) * HUB_R);
      }
      const gap = Math.hypot(P[0] - q[0], P[1] - q[1]);
      const f = gap > reach ? reach / gap : 1;
      q[0] += (P[0] - q[0]) * f;
      q[1] += (P[1] - q[1]) * f;
    });
    const boxes = [[cx - core / 2, H / 2 - core / 2, cx + core / 2, H / 2 + core / 2]];
    if (selected >= 0) boxes.push(block);
    for (let pass = 0, moved = true; moved && pass < 16; pass++) {
      moved = false;
      for (let i = 0; i < want.length; i++) {
        for (let j = i + 1; j < want.length; j++) {
          const a = want[i];
          const b = want[j];
          const dx = a[0] - b[0];
          const dy = a[1] - b[1];
          const ox = (sizes[i][0] + sizes[j][0]) / 2 + 8 - Math.abs(dx);
          const oy = (sizes[i][1] + sizes[j][1]) / 2 + 8 - Math.abs(dy);
          if (ox <= 0.5 || oy <= 0.5) continue;
          moved = true;
          const sx = dx < 0 ? -ox / 2 : ox / 2;
          const sy = dy < 0 ? -oy / 2 : oy / 2;
          const roomX = inX(a[0] + sx, sizes[i][0]) && inX(b[0] - sx, sizes[j][0]);
          const roomY = inY(a[1] + sy, sizes[i][1]) && inY(b[1] - sy, sizes[j][1]);
          if (roomX === roomY ? ox < oy : roomX) {
            a[0] += sx;
            b[0] -= sx;
          } else {
            a[1] += sy;
            b[1] -= sy;
          }
        }
      }
      want.forEach((q, i) => {
        const [w, h] = sizes[i];
        fit(q, w, h);
        for (const box of boxes) if (out(q, w, h, box, boxes)) moved = true;
        fit(q, w, h);
      });
    }
    const fade = reduced ? 1 : smooth(clamp((e - 0.55) / 0.45));
    pills.forEach((pill, i) => {
      const [w, h] = sizes[i];
      pos[i][0] += (want[i][0] - pos[i][0]) * k;
      pos[i][1] += (want[i][1] - pos[i][1]) * k;
      pill.style.transform = `translate3d(${(pos[i][0] - w / 2).toFixed(1)}px, ${(pos[i][1] - h / 2).toFixed(1)}px, 0)`;
      pill.style.opacity = fade.toFixed(3);
    });
    placed = true;
  };

  const sense = () => {
    pointer = null;
    pillHot = -1;
    if (!client || !wide) return;
    const target = document.elementFromPoint(client.x, client.y);
    if (!target || !orbit.contains(target) || card.contains(target)) return;
    const box = stage.getBoundingClientRect();
    pointer = { x: client.x - box.left, y: client.y - box.top };
    const pill = target.closest<HTMLElement>(".home-reach-place");
    pillHot = pill ? pills.indexOf(pill) : -1;
  };

  const tick = (now: number) => {
    raf = 0;
    if (!visible) return;
    raf = requestAnimationFrame(tick);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    if (coarse && last && now - last < 31) return;
    last = now;
    t += dt;
    if (!root.classList.contains("loader-cover")) intro = Math.min(1, intro + dt / INTRO);
    if (client) sense();
    const tm = 1 - Math.pow(0.95, dt * 60);
    const [tx, ty] = pointer ? [pointer.x / W - 0.5, pointer.y / H - 0.5] : [0, 0];
    mx += (tx - mx) * tm;
    my += (ty - my) * tm;
    draw(dt);
  };

  const start = () => {
    if (reduced) draw(0);
    else if (visible && !raf) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };

  const resize = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, coarse ? 1 : 1.5);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (wide !== wideQuery.matches) {
      wide = wideQuery.matches;
      ({ particles, pulses, rand } = build(wide));
      for (const pulse of pulses) pulse.t0 += t;
    }
    if (!wide) {
      client = null;
      sense();
      for (const pill of pills) pill.style.cssText = "";
    }
    pills.forEach((pill, i) => {
      sizes[i][0] = pill.offsetWidth;
      sizes[i][1] = pill.offsetHeight;
    });
    measure();
    placed = false;
    draw(0);
  };

  function measure() {
    block[0] = card.offsetLeft;
    block[1] = card.offsetTop;
    block[2] = card.offsetLeft + card.offsetWidth;
    block[3] = card.offsetTop + card.offsetHeight;
    const style = getComputedStyle(list);
    lo = parseFloat(style.paddingLeft) || 16;
    hi = W - (parseFloat(style.paddingRight) || 16);
    core = tile?.offsetWidth ?? 0;
  }

  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || !wide) return;
    client = { x: event.clientX, y: event.clientY };
    if (reduced) {
      sense();
      draw(0);
    }
  };

  const leave = () => {
    client = null;
    sense();
    if (reduced) draw(0);
  };

  const click = (event: MouseEvent) => {
    const box = stage.getBoundingClientRect();
    camera(ease(clamp(intro)));
    const i = hit(event.clientX - box.left, event.clientY - box.top);
    if (i >= 0) onPick(i);
  };

  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    start();
  });
  const ro = new ResizeObserver(resize);
  io.observe(stage);
  ro.observe(stage);
  orbit.addEventListener("pointermove", move);
  orbit.addEventListener("pointerleave", leave);
  stage.addEventListener("click", click);

  return {
    stop: () => {
      cancelAnimationFrame(raf);
      raf = 0;
      visible = false;
      io.disconnect();
      ro.disconnect();
      orbit.removeEventListener("pointermove", move);
      orbit.removeEventListener("pointerleave", leave);
      stage.removeEventListener("click", click);
    },
    select: (i: number) => {
      selected = i;
      measure();
      if (reduced) draw(0);
    },
  };
}
