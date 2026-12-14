"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

const behavior = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");

function stops(list: HTMLElement) {
  const cards = [...list.children] as HTMLElement[];
  const max = list.scrollWidth - list.clientWidth;
  return [...new Set([...cards.map((card) => Math.min(max, card.offsetLeft - cards[0].offsetLeft)), max])].sort(
    (a, b) => a - b,
  );
}

function settle(list: HTMLElement, left: number) {
  let timer = 0;
  const wait = () => {
    clearTimeout(timer);
    timer = window.setTimeout(done, 150);
  };
  const done = () => {
    list.removeEventListener("scroll", wait);
    if (list.dataset.drag === "settle") delete list.dataset.drag;
  };
  list.dataset.drag = "settle";
  list.addEventListener("scroll", wait, { passive: true });
  wait();
  list.scrollTo({ left, behavior: behavior() });
}

export function useCardRail<T extends HTMLElement>() {
  const list = useRef<T>(null);
  const [edges, setEdges] = useState([true, false]);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const start = el.scrollLeft < 1;
      const end = el.scrollLeft > max - 1;
      setEdges((prev) => (prev[0] === start && prev[1] === end ? prev : [start, end]));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  const go = (dir: number) => {
    const el = list.current;
    if (!el) return;
    const all = stops(el);
    const target = dir > 0 ? all.find((s) => s > el.scrollLeft + 1) : all.findLast((s) => s < el.scrollLeft - 1);
    if (target !== undefined) el.scrollTo({ left: target, behavior: behavior() });
  };

  const drag = (e: PointerEvent<T>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = e.currentTarget;
    const x = e.clientX;
    const left = el.scrollLeft;
    let moving = false;
    const move = (m: globalThis.PointerEvent) => {
      if (!moving) {
        if (Math.abs(m.clientX - x) < 6) return;
        moving = true;
        el.setPointerCapture(m.pointerId);
        el.dataset.drag = "move";
      }
      el.scrollLeft = left - (m.clientX - x);
    };
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      if (!moving) return;
      const card = el.firstElementChild as HTMLElement;
      const aim = el.scrollLeft + Math.sign(el.scrollLeft - left) * card.offsetWidth * 0.3;
      settle(
        el,
        stops(el).reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a)),
      );
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  return { list, edges, go, drag };
}

type RailArrowsProps = {
  controls: string;
  noun: string;
  edges: boolean[];
  go: (dir: number) => void;
  className?: string;
};

export function RailArrows({ controls, noun, edges, go, className = "" }: RailArrowsProps) {
  return (
    <div
      role="group"
      aria-label={`${noun[0].toUpperCase()}${noun.slice(1)} navigation`}
      className={`gap-2.5 ${edges[0] && edges[1] ? "invisible" : ""} ${className}`}
    >
      {[-1, 1].map((dir) => (
        <button
          key={dir}
          type="button"
          aria-controls={controls}
          aria-label={dir < 0 ? `Previous ${noun}` : `Next ${noun}`}
          aria-disabled={edges[dir < 0 ? 0 : 1]}
          onClick={() => go(dir)}
          className="btn-glass glass-pill size-12.5 transition-opacity duration-300 aria-disabled:pointer-events-none aria-disabled:opacity-35"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" className={`size-5 ${dir < 0 ? "-scale-x-100" : ""}`}>
            <path
              d="m7.5 5 5 5-5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      ))}
    </div>
  );
}
