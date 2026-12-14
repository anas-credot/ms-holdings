"use client";

import { useEffect, useRef } from "react";
import { liquidGlass } from "@/lib/liquid-glass";

const LINK = "a, button, summary, input, select, textarea, label, [data-cursor-link]";
const MEDIA = "[data-cursor-media]";
const PLAIN = "[data-cursor-plain]";
const LABEL = "[data-cursor-label]";
const LENS = { bezel: 1, scale: 46, blur: 0.3, saturate: 1.3 };
const REST = 0.46;
const OVER_LINK = 0.72;
const OVER_MEDIA = 1;
const OVER_LABEL = 1.2;
const PRESSED = 0.84;
const FOLLOW = 0.2;
const GROW = 0.16;
const LIGHT = 0.12;

export function SiteCursor() {
  const lightRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const light = lightRef.current;
    const cursor = cursorRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    const text = labelRef.current;
    if (!light || !cursor || !ring || !dot || !text) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const releaseLens = liquidGlass(ring, LENS);
    root.classList.add("has-custom-cursor");

    const raise = () => {
      if (cursor.matches(":popover-open")) cursor.hidePopover();
      cursor.showPopover();
    };
    const onToggle = (e: Event) => {
      if (e.target !== cursor && e.target instanceof Element && e.target.matches(":popover-open, :modal")) raise();
    };
    const dialogs = new MutationObserver((records) => {
      if (records.some((r) => r.target instanceof HTMLDialogElement && r.target.matches(":modal"))) raise();
    });
    raise();

    let px = innerWidth / 2;
    let py = innerHeight / 2;
    let rx = px;
    let ry = py;
    let lx = px;
    let ly = py;
    let scale = REST;
    let target = REST;
    let pressed = false;
    let seen = false;
    let raf = 0;
    let labelled: Element | null = null;
    const setLabel = () => {
      const value = labelled?.getAttribute("data-cursor-label") ?? "";
      if (value && text.textContent !== value) text.textContent = value;
    };
    const labels = new MutationObserver(setLabel);

    const ease = (from: number, to: number, f: number) => (reduce ? to : from + (to - from) * f);

    const tick = () => {
      rx = ease(rx, px, FOLLOW);
      ry = ease(ry, py, FOLLOW);
      lx = ease(lx, px, LIGHT);
      ly = ease(ly, py, LIGHT);
      scale = ease(scale, pressed ? target * PRESSED : target, GROW);
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${scale})`;
      light.style.transform = `translate3d(${lx}px, ${ly}px, 0)`;
      const settled =
        Math.abs(px - lx) + Math.abs(py - ly) + Math.abs(px - rx) + Math.abs(py - ry) < 0.2 &&
        Math.abs(scale - (pressed ? target * PRESSED : target)) < 0.001;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX;
      py = e.clientY;
      if (!seen) {
        rx = px;
        ry = py;
        seen = true;
      }
      cursor.dataset.visible = "";
      dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      const el = e.target instanceof Element ? e.target : null;
      const plain = el?.closest(PLAIN);
      const hit = plain ? null : el?.closest(`${MEDIA}, ${LABEL}, ${LINK}`);
      const kind = !hit ? "" : hit.matches(LABEL) ? "label" : hit.matches(MEDIA) ? "media" : "link";
      labelled = kind === "label" ? hit! : null;
      setLabel();
      cursor.dataset.hover = kind;
      target = kind === "label" ? OVER_LABEL : kind === "media" ? OVER_MEDIA : kind ? OVER_LINK : REST;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      pressed = !(e.target instanceof Element && e.target.closest(PLAIN));
      wake();
    };
    const onUp = () => {
      pressed = false;
      wake();
    };
    const hide = () => {
      delete cursor.dataset.visible;
    };
    const onOver = (e: PointerEvent) => {
      if (e.target instanceof HTMLIFrameElement) hide();
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onDown);
    addEventListener("pointerup", onUp);
    addEventListener("blur", hide);
    root.addEventListener("pointerleave", hide);
    document.addEventListener("pointerover", onOver);
    document.addEventListener("toggle", onToggle, true);
    dialogs.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    labels.observe(document.body, { subtree: true, attributeFilter: ["data-cursor-label"] });
    wake();

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerdown", onDown);
      removeEventListener("pointerup", onUp);
      removeEventListener("blur", hide);
      root.removeEventListener("pointerleave", hide);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("toggle", onToggle, true);
      dialogs.disconnect();
      labels.disconnect();
      if (cursor.matches(":popover-open")) cursor.hidePopover();
      root.classList.remove("has-custom-cursor");
      releaseLens();
    };
  }, []);

  return (
    <>
      <div ref={lightRef} aria-hidden="true" className="site-cursor-light" />
      <div ref={cursorRef} aria-hidden="true" popover="manual" className="site-cursor">
        <span ref={ringRef} className="site-cursor-ring">
          <svg viewBox="0 0 24 24">
            <path d="M7 17L17 7M9 7h8v8" />
          </svg>
          <span ref={labelRef} className="site-cursor-label" />
        </span>
        <span ref={dotRef} className="site-cursor-dot" />
      </div>
    </>
  );
}
