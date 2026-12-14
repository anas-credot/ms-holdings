"use client";

import { useEffect, useRef } from "react";
import { liquidSea, type SeaState } from "@/lib/liquid-sea";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const quadInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

export function FooterWave() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const footer = canvas?.parentElement;
    const body = footer?.querySelector<HTMLElement>(".site-footer-body");
    if (!canvas || !footer || !body) return;
    const sea = liquidSea(canvas);
    const state: SeaState = { p: 0, lift: 0, hy: 0, hs: 1, pos: [0.5, 0.5] };
    footer.toggleAttribute("data-wave", true);
    const coarse = !matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const size = () => sea?.resize(Math.min(devicePixelRatio || 1, coarse ? 1 : 1.5));
    let mark = 1;
    let span = 1;
    const measure = () => {
      const h = innerHeight;
      const content = body.offsetHeight - parseFloat(getComputedStyle(body).paddingTop);
      const fit = content <= h - 112;
      if (fit !== footer.hasAttribute("data-fit")) footer.toggleAttribute("data-fit", fit);
      span = Math.max(1, footer.offsetHeight);
      const pad = parseFloat(getComputedStyle(body).paddingTop);
      mark = Math.min(span - 1, fit ? content : pad + 0.25 * h);
    };
    const ro = new ResizeObserver(() => {
      size();
      measure();
    });
    ro.observe(canvas);
    ro.observe(body);
    size();
    measure();
    const t0 = performance.now();
    let cur = 0;
    let last = 0;
    let odd = false;
    let risen = false;
    let shown = false;
    let frame = 0;

    const level = () => {
      const s = innerHeight - footer.getBoundingClientRect().top;
      return clamp(s < mark ? (0.5 * s) / mark : 0.5 + (0.5 * (s - mark)) / Math.max(1, span - mark));
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const target = level();
      cur = reduce.matches ? target : cur + (target - cur) * (1 - Math.exp(-dt / 0.35));
      if (Math.abs(target - cur) < 0.0005) cur = target;
      if (cur > 0.5 !== risen && (cur > 0.5 || cur < 0.35)) {
        risen = cur > 0.5;
        footer.toggleAttribute("data-risen", risen);
      }
      if (cur > 0 !== shown) {
        shown = cur > 0;
        canvas.style.visibility = shown ? "visible" : "";
      }
      if (!sea) {
        canvas.classList.toggle("site-footer-tide-flat", cur > 0.5);
        return;
      }
      odd = !odd;
      if (coarse && odd && target === cur) return;
      state.p = quadInOut(cur);
      state.lift = 0.5 * clamp((cur - 0.8) / 0.2);
      sea.draw(reduce.matches ? 4 : (now - t0) / 1000, state);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        if (entry.isIntersecting) frame = requestAnimationFrame(tick);
        else if (cur > 0) {
          cur = 0;
          shown = false;
          canvas.style.visibility = "";
          risen = false;
          footer.removeAttribute("data-risen");
          state.p = 0;
          sea?.draw(0, state);
        }
      },
      { rootMargin: "0px 0px 1px 0px" },
    );
    io.observe(footer);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      footer.removeAttribute("data-wave");
      footer.removeAttribute("data-risen");
      footer.removeAttribute("data-fit");
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="site-footer-tide" />;
}
