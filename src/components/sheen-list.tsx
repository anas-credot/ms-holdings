"use client";

import type { ComponentProps, PointerEvent } from "react";

export const trackSheen = (e: PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
};

export function SheenList(props: ComponentProps<"ul">) {
  return <ul {...props} onPointerMove={trackSheen} />;
}
