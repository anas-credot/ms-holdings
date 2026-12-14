"use client";

import Image from "next/image";
import { useEffect, useRef, type MouseEvent } from "react";
import { trackSheen } from "@/components/sheen-list";
import { scrollToElement } from "@/components/smooth-scroll";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { bezel: 0.9, scale: 30, blur: 2.4, saturate: 1.7 };

export function HomeHeroLink() {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (ref.current) return liquidGlass(ref.current, LENS);
  }, []);

  const jump = (e: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById("who-we-are");
    if (!target) return;
    e.preventDefault();
    scrollToElement(target);
  };

  return (
    <a ref={ref} href="#who-we-are" onClick={jump} onPointerMove={trackSheen} className="home-hero-link glass-pill">
      <Image src="/images/home-hero-about.webp" alt="" width={85} height={85} draggable={false} className="home-hero-link-thumb" />
      <span className="flex min-w-0 flex-col justify-between py-0.5">
        <span className="pr-11 font-display text-base leading-5 font-medium tracking-[-0.02em]">Learn about us</span>
        <span className="line-clamp-2 max-w-[30ch] text-paragraph-sm leading-[1.4] text-white/66">MS Holdings is a global corporate holding company.</span>
      </span>
      <i aria-hidden="true" className="arrow-ring" />
    </a>
  );
}
