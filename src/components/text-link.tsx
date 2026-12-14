"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

type TextLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

export function TextLink({ href, className = "", children }: TextLinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        io.disconnect();
      },
      { rootMargin: "0px 0px -80px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Link
      ref={ref}
      href={href}
      data-shown={shown || undefined}
      className={`link-line relative block w-fit pb-1.25 text-paragraph leading-5 font-semibold tracking-[-0.005em] before:absolute before:inset-x-0 before:top-1/2 before:h-11 before:-translate-y-1/2 md:pb-2.5 ${className}`}
    >
      {children}
    </Link>
  );
}
