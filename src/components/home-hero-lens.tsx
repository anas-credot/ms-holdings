"use client";

import { useEffect, useRef } from "react";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { map: "/images/home-hero-mark-lens.webp", scale: 0.07, blur: 1, saturate: 1 };

export function HomeHeroLens() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (ref.current) return liquidGlass(ref.current, LENS);
  }, []);

  return <i ref={ref} aria-hidden="true" className="home-hero-mark-lens" />;
}
