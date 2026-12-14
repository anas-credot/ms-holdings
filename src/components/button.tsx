"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { bezel: 0.9, scale: 30, blur: 2.4, saturate: 1.7 };

type ButtonProps = {
  href: string;
  variant?: "primary" | "secondary";
  className?: string;
  children: ReactNode;
};

export function Button({ href, variant = "primary", className = "", children }: ButtonProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (variant === "secondary" && ref.current) return liquidGlass(ref.current, LENS);
  }, [variant]);

  const look = variant === "primary" ? "btn-solid" : "btn-glass glass-pill";

  return (
    <Link ref={ref} href={href} className={`${look} h-12.5 px-7.5 text-paragraph leading-6 tracking-[-0.005em] ${className}`}>
      <span className="relative z-5">{children}</span>
    </Link>
  );
}
