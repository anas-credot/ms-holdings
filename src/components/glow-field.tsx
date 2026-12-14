"use client";

import { useEffect, useRef } from "react";

export function GlowField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = ref.current;
    const section = field?.parentElement;
    if (!field || !section) return;
    const io = new IntersectionObserver(([entry]) => field.toggleAttribute("data-on", entry.isIntersecting), {
      rootMargin: "-1px 0px 30% 0px",
    });
    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="glow-field">
      <i />
      <i />
      <i />
    </div>
  );
}
