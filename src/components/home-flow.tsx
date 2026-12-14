"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { liquidSea, liquidTide, type SeaState } from "@/lib/liquid-sea";

const C = 500;
const R = 372;
const HALF = 47;
const SPAWN = 197;
const STORY = 1.19;
const COPY = 1.84;

const parts = [
  { key: "growth", label: "Growth", mid: -90 },
  { key: "innovation", label: "Innovation", mid: 30 },
  { key: "legacy", label: "Legacy", mid: 150 },
];

const pt = (a: number, r: number) => [C + r * Math.cos((a * Math.PI) / 180), C + r * Math.sin((a * Math.PI) / 180)];
const arc = (a0: number, a1: number, r: number) => {
  if (a1 - a0 < 0.2 || r < 1) return "";
  const [x0, y0] = pt(a0, r);
  const [x1, y1] = pt(a1, r);
  return `M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r.toFixed(2)} ${r.toFixed(2)} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const expoOut = (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
const quadInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const tween = (t: number, start: number, dur: number, ease = (x: number) => x) => ease(clamp((t - start) / dur));

const story = (t: number) => {
  const h = tween(t, 0, 0.22, (x) => x * x);
  return {
    p: tween(t, 0, 0.22, quadInOut),
    hy: -0.16 * h,
    hs: 1 + 0.12 * h,
    lift: tween(t, 0.22, 0.78),
    c: tween(t, 0.22, 0.3),
    u: tween(t, 0.22, 0.36),
    l: [tween(t, 0.56, 0.08), tween(t, 0.64, 0.08), tween(t, 0.72, 0.08)],
    x: tween(t, 1, 0.13, (x) => x * x * x),
    w: tween(t, 1, 0.16),
  };
};

export function HomeFlow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;
    const q = <T extends Element>(s: string) => section.querySelector<T>(s)!;
    const qa = <T extends Element>(s: string) => [...section.querySelectorAll<T>(s)];
    const pin = q<HTMLElement>(".home-flow-pin");
    const hero = q<HTMLElement>(".home-flow-hero");
    const scene = q<HTMLElement>(".home-hero-scene");
    const fallback = q<HTMLElement>(".home-flow-sea-fallback");
    const tideEl = q<HTMLCanvasElement>(".home-flow-tide");
    const stage = q<HTMLElement>(".home-flow-stage");
    const text = q<HTMLElement>(".home-flow-text");
    const lines = qa<HTMLElement>(".home-flow-line > span");
    const arcs = qa<SVGPathElement>(".home-flow-arc");
    const dots = qa<SVGCircleElement>(".home-flow-dot");
    const labels = qa<HTMLElement>(".home-flow-label > span");
    const lit = qa<Element>("[data-part]");
    const next = section.nextElementSibling instanceof HTMLElement ? section.nextElementSibling : null;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = !matchMedia("(hover: hover) and (pointer: fine)").matches;
    const phone = matchMedia("(max-width: 47.99rem)");

    const sea = liquidSea(q<HTMLCanvasElement>(".home-flow-sea"));
    const still = document.createElement("canvas");
    const place = (el: HTMLElement) => {
      let [x, y] = [0, 0];
      for (let n: Element | null = el; n instanceof HTMLElement && n !== pin; n = n.offsetParent) [x, y] = [x + n.offsetLeft, y + n.offsetTop];
      return [x, y, el.offsetWidth, el.offsetHeight];
    };
    const texture = () => {
      const ctx = still.getContext("2d");
      if (!sea || !ctx || !pin.clientWidth || !pin.clientHeight) return;
      [still.width, still.height] = [pin.clientWidth, pin.clientHeight];
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, still.width, still.height);
      for (const el of hero.querySelectorAll<HTMLElement>("[data-still]")) {
        const [x, y, w, h] = place(el);
        if (!w || !h) continue;
        const css = getComputedStyle(el);
        if (el instanceof HTMLImageElement) {
          if (!el.naturalWidth) continue;
          const [iw, ih] = [el.naturalWidth, el.naturalHeight];
          const k = css.objectFit === "cover" ? Math.max(w / iw, h / ih) : css.objectFit === "contain" ? Math.min(w / iw, h / ih) : 0;
          const [dw, dh] = k ? [iw * k, ih * k] : [w, h];
          const [ox, oy] = (css.objectPosition.match(/calc\(.*?\)|\S+/g) ?? []).map((v, i) => {
            const free = i ? h - dh : w - dw;
            return v.endsWith("%") ? (parseFloat(v) / 100) * free : v.endsWith("px") ? parseFloat(v) : free / 2;
          });
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          ctx.drawImage(el, x + ox, y + oy, dw, dh);
          ctx.restore();
        } else {
          const fill = ctx.createLinearGradient(0, y, 0, y + h);
          for (const [, c, v, u] of css.backgroundImage.matchAll(/rgba?\(([^)]*)\)\s+(-?[\d.]+)(px|%)/g))
            fill.addColorStop(clamp(u === "%" ? +v / 100 : +v / h), `rgb(0 0 0 / ${c.split(/[\s,/]+/)[3] ?? 1})`);
          ctx.fillStyle = fill;
          ctx.fillRect(x, y, w, h);
        }
      }
      sea.texture(still);
    };
    let growing = false;
    const grow = (e: AnimationEvent) => {
      if (!(e.target instanceof Element) || !e.target.matches("[data-still], :has([data-still])")) return;
      growing = e.type === "animationstart";
      if (!growing) texture();
    };
    hero.addEventListener("load", texture, true);
    for (const type of ["animationstart", "animationend", "animationcancel"] as const) hero.addEventListener(type, grow, true);
    const tide = liquidTide(tideEl);
    const sky: SeaState = { p: 0, lift: 0, hy: 0, hs: 1, pos: [0.5, 0.5] };
    section.toggleAttribute("data-gl", !!sea);

    const sizeCanvases = () => {
      sea?.resize(Math.min(devicePixelRatio || 1, phone.matches ? 1 : 1.5));
      tide?.resize(1);
      texture();
    };
    sizeCanvases();
    const ro = new ResizeObserver(sizeCanvases);
    ro.observe(pin);

    let hover: string | null = null;
    let fill: string | null = null;
    let live = false;
    let quiet = false;
    const paint = () => {
      const key = hover ?? fill;
      if (hover) stage.dataset.mode = "hover";
      else if (fill) stage.dataset.mode = "fill";
      else delete stage.dataset.mode;
      for (const el of lit) el.toggleAttribute("data-lit", el.getAttribute("data-part") === key);
    };
    const pick = (e: MouseEvent) => {
      const key = (e.target as Element).closest("[data-part]")?.getAttribute("data-part") ?? null;
      if (!live || !key || key === hover) return;
      hover = key;
      paint();
    };
    const leave = () => {
      if (!hover) return;
      hover = null;
      paint();
    };
    stage.addEventListener("mouseover", pick);
    stage.addEventListener("click", pick);
    stage.addEventListener("mouseleave", leave);

    let wash = 0;
    const render = (t: number) => {
      const s = story(t);
      Object.assign(sky, { p: s.p, lift: s.lift, hy: s.hy, hs: s.hs });
      wash = s.w;
      scene.style.transform = s.p > 0 ? `translateY(${(s.hy * 100).toFixed(3)}%) scale(${s.hs.toFixed(4)})` : "";
      hero.style.pointerEvents = s.p > 0.1 ? "none" : "";
      if (!sea) fallback.style.clipPath = `inset(${((1 - s.p) * 100).toFixed(2)}% 0 0 0)`;
      if (!tide) tideEl.style.background = s.w > 0.5 ? "#000" : "";
      if (next) {
        const o = smooth(0.35, 0.85, s.w);
        next.style.opacity = o >= 1 ? "" : o.toFixed(3);
      }

      const ct = s.c * COPY;
      const a = expoOut(clamp(ct / 1.2));
      text.style.opacity = a.toFixed(4);
      text.style.visibility = a > 0 ? "visible" : "hidden";
      text.style.transform = `translateZ(${(-500 * (1 - a)).toFixed(2)}px)`;
      lines.forEach((el, i) => {
        const e = expoOut(clamp((ct - (0.1 + i * 0.17)) / 1.4));
        const b = 5 * (1 - expoOut(clamp((ct - i * 0.06) / 0.7)));
        el.style.opacity = e.toFixed(4);
        el.style.transform = `translateY(${(100 * (1 - e)).toFixed(2)}%)`;
        el.style.filter = b > 0.01 ? `blur(${b.toFixed(2)}px)` : "";
      });

      const e = 1 - (1 - s.u) ** 3;
      const rot = 360 * (1 - e);
      const rad = R * (0.94 + 0.06 * e + 0.025 * Math.sin(Math.PI * e));
      let filling: string | null = null;
      parts.forEach((part, i) => {
        const a0 = part.mid - HALF + rot;
        arcs[i].setAttribute("d", s.u > 0 && a0 < SPAWN ? arc(a0, Math.min(part.mid + HALF + rot, SPAWN), rad) : "");
        arcs[i].style.strokeOpacity = clamp(s.u * 10).toFixed(3);
        dots[i].setAttribute("r", (4.5 * smooth(0.2, 0.8, s.l[i])).toFixed(2));
        labels[i].style.transform = `translateY(${(115 * (1 - smooth(0, 0.7, s.l[i]))).toFixed(2)}%)`;
        if (s.l[i] > 0.02 && s.l[i] < 0.995) filling = part.key;
      });
      stage.style.transform = s.x > 0 ? `translate(-50%, -50%) scale(${(1 - 0.16 * s.x).toFixed(4)})` : "";
      stage.style.opacity = s.x > 0 ? (1 - s.x).toFixed(4) : "";

      const off = t >= 0.22 && t < 1;
      if (off !== quiet) {
        quiet = off;
        document.documentElement.classList.toggle("header-off", off);
      }
      const on = t > 0.82 && t < 1;
      if (on !== live) {
        live = on;
        stage.classList.toggle("is-live", on);
        if (!on) hover = null;
      }
      if (filling !== fill || !live) {
        fill = filling;
        paint();
      }
    };

    const progress = () => {
      const r = section.getBoundingClientRect();
      return clamp(-r.top / Math.max(1, r.height - pin.offsetHeight));
    };
    let cur = progress();
    let shown = -1;
    let raf = 0;
    let last = 0;
    let drawn = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const target = progress();
      cur = reduce ? target : cur + (target - cur) * (1 - Math.exp(-dt / 0.22));
      if (Math.abs(target - cur) < 1e-4) cur = target;
      const moved = cur !== shown;
      if (moved) {
        render(cur * STORY);
        shown = cur;
      }
      if (coarse && !moved && now - drawn < 31) return;
      drawn = now;
      if (growing && sky.p > 0) texture();
      const time = reduce ? 4 : (now - t0) / 1000;
      if (wash < 0.9995) sea?.draw(time, sky);
      tide?.draw(time, wash);
    };
    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      cur = progress();
      render(cur * STORY);
      shown = cur;
    };
    render(cur * STORY);
    shown = cur;
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(section);

    return () => {
      if (next) next.style.opacity = "";
      document.documentElement.classList.remove("header-off");
      hero.removeEventListener("load", texture, true);
      for (const type of ["animationstart", "animationend", "animationcancel"] as const) hero.removeEventListener(type, grow, true);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      stage.removeEventListener("mouseover", pick);
      stage.removeEventListener("click", pick);
      stage.removeEventListener("mouseleave", leave);
    };
  }, []);

  return (
    <section ref={ref} aria-labelledby="home-flow-title" className="home-flow">
      <div id="who-we-are" data-rail="Who we are" data-rail-description="One vision. Shared purpose." aria-labelledby="home-flow-title" aria-hidden="true" className="home-flow-mark" />
      <div className="home-flow-pin">
        <div className="home-flow-hero">{children}</div>
        <canvas aria-hidden="true" className="home-flow-sea" />
        <i aria-hidden="true" className="home-flow-sea-fallback" />
        <div className="home-flow-stage">
          <svg viewBox="0 0 1000 1000" aria-hidden="true" className="home-flow-ring">
            {parts.map((p) => (
              <path key={p.key} data-part={p.key} className="home-flow-arc" d={arc(p.mid - HALF, p.mid + HALF, R)} />
            ))}
            {parts.map((p) => {
              const [cx, cy] = pt(p.mid, R - 40);
              return <circle key={p.key} data-part={p.key} className="home-flow-dot" cx={cx.toFixed(2)} cy={cy.toFixed(2)} r="0" />;
            })}
            {parts.map((p) => (
              <path key={p.key} data-part={p.key} className="home-flow-hit" d={arc(p.mid - HALF, p.mid + HALF, R)} />
            ))}
          </svg>
          {parts.map((p) => (
            <div key={p.key} aria-hidden="true" data-part={p.key} className="home-flow-label eyebrow">
              <span>{p.label}</span>
            </div>
          ))}
          <div className="home-flow-copy">
            <h2 id="home-flow-title" className="home-flow-text">
              <span className="home-flow-line">
                <span>Uniting diverse entities across sectors</span>
              </span>{" "}
              <span className="home-flow-line">
                <span>
                  to drive enduring <em data-part="growth">growth</em>, foster <em data-part="innovation">innovation</em>,
                </span>
              </span>{" "}
              <span className="home-flow-line">
                <span>
                  and create lasting value and <em data-part="legacy">legacy</em>.
                </span>
              </span>
            </h2>
          </div>
        </div>
        <canvas aria-hidden="true" className="home-flow-tide" />
      </div>
    </section>
  );
}
