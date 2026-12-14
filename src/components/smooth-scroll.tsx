"use client";

import Lenis from "lenis";
import { useEffect } from "react";

let lenis: Lenis | undefined;

export function scrollToElement(el: HTMLElement) {
  if (lenis) return lenis.scrollTo(el);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
}

export function SmoothScroll() {
  useEffect(() => {
    const instance = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      autoRaf: true,
      autoToggle: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
    });
    lenis = instance;
    return () => {
      instance.destroy();
      if (lenis === instance) lenis = undefined;
    };
  }, []);

  return null;
}
