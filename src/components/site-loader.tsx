"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { type InkState, liquidLoader } from "@/lib/liquid-sea";
import { inkMap } from "@/lib/mark-ink";

const RISE = 1000;
const WRITE_AT = 800;
const WRITE = 1900;
const HOLD = 450;
const GONE = 700;
const LEAVE = 1100;
const COVER = 800;
const UNDER = 200;
const MAX_WAIT = 8000;
const FADE = 600;

type Mode = "intro" | "cover" | "wait" | "reveal" | "idle";

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const pen = (t: number) => (1 - Math.cos(Math.PI * clamp(t))) / 2;

export function SiteLoader() {
  const router = useRouter();
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arrive = useRef<(path: string) => void>(() => {});

  useEffect(() => arrive.current(pathname), [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const html = document.documentElement;
    const water = matchMedia("(prefers-reduced-motion: reduce)").matches ? null : liquidLoader(canvas, inkMap());
    const scale = matchMedia("(pointer: coarse)").matches ? 1 : Math.min(devicePixelRatio, 1.5);
    const t0 = performance.now();
    let mode: Mode = "intro";
    let start = t0;
    let leave = 0;
    let raf = 0;
    let timer = 0;
    let href = "";
    let target = "";
    let here = location.pathname;
    let landed = false;
    let loaded = document.readyState === "complete";
    let fonts = false;

    const held = () =>
      [...document.querySelectorAll<HTMLImageElement>("img[data-loader-wait]")].some((img) => !img.complete && img.getClientRects().length > 0);
    const ready = (now: number) => (loaded && fonts && !held()) || now - t0 >= MAX_WAIT;
    const onLoad = () => {
      loaded = true;
    };
    document.fonts.ready.then(() => {
      fonts = true;
    });
    arrive.current = (path) => {
      here = path;
      if (path === target) landed = true;
    };

    const box = (): InkState["box"] => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const tw = (Math.min(w * 0.66, 440) * 1024) / 960;
      return [0.5 - tw / w / 2, 0.5 - tw / h / 4, tw / w, tw / h / 2];
    };

    const finish = () => {
      mode = "idle";
      cancelAnimationFrame(raf);
      raf = 0;
      water?.clear();
      root.dataset.veil = "off";
      delete root.dataset.active;
      html.classList.remove("loader-lock", "loader-cover");
    };

    const frame = (now: number) => {
      if (!water) {
        if (!ready(now)) raf = requestAnimationFrame(frame);
        else {
          root.dataset.veil = "fade";
          timer = window.setTimeout(finish, FADE);
        }
        return;
      }
      const e = now - start;
      const s: InkState = { top: 1, bot: 0, write: 0, gone: 0, box: box() };
      if (mode === "intro") {
        s.top = ease(clamp(e / RISE));
        s.write = pen((e - WRITE_AT) / WRITE);
        if (e >= RISE && root.dataset.veil !== "off") root.dataset.veil = "off";
        if (!leave && e >= WRITE_AT + WRITE + HOLD && ready(now)) leave = now;
        if (leave) {
          s.gone = ease(clamp((now - leave) / GONE));
          s.bot = ease(clamp((now - leave - 150) / LEAVE));
          if (now - leave >= LEAVE + 150) return finish();
        }
      } else if (mode === "cover") {
        s.top = ease(clamp(e / COVER));
        if (e >= COVER) {
          html.classList.add("loader-cover");
          mode = "wait";
          start = now;
          router.push(href);
        }
      } else if (mode === "wait") {
        if ((landed && e >= UNDER && !held()) || e >= MAX_WAIT) {
          mode = "reveal";
          start = now;
        }
      } else {
        s.bot = ease(clamp(e / LEAVE));
        if (e >= LEAVE) return finish();
      }
      water.resize(scale);
      water.draw(now / 1000, s);
      raf = requestAnimationFrame(frame);
    };

    const begin = (next: Mode) => {
      mode = next;
      start = performance.now();
      root.dataset.active = "";
      html.classList.add("loader-lock");
      if (next !== "cover") html.classList.add("loader-cover");
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onClick = (e: MouseEvent) => {
      if (!water || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      e.preventDefault();
      if (mode !== "idle") return;
      href = url.pathname + url.search + url.hash;
      target = url.pathname;
      landed = false;
      begin("cover");
    };

    const onPop = () => {
      if (!water || mode !== "idle" || location.pathname === here) return;
      target = location.pathname;
      landed = false;
      begin("wait");
      water.resize(scale);
      water.draw(performance.now() / 1000, { top: 1, bot: 0, write: 0, gone: 0, box: box() });
    };

    root.dataset.js = "";
    addEventListener("load", onLoad);
    addEventListener("popstate", onPop);
    document.addEventListener("click", onClick, true);
    begin("intro");

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      removeEventListener("load", onLoad);
      removeEventListener("popstate", onPop);
      document.removeEventListener("click", onClick, true);
      html.classList.remove("loader-lock", "loader-cover");
      arrive.current = () => {};
    };
  }, [router]);

  return (
    <div ref={rootRef} data-active="" role="status" aria-label="Loading" className="site-loader">
      <noscript>
        <style>{".site-loader{display:none}"}</style>
      </noscript>
      <div className="site-loader-veil" />
      <canvas ref={canvasRef} aria-hidden="true" className="site-loader-canvas" />
    </div>
  );
}
