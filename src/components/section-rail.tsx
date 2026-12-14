"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { scrollToElement } from "@/components/smooth-scroll";

type Section = { id: string; title: string; text: string };

const readSections = () =>
  [...document.querySelectorAll<HTMLElement>("[data-rail][id]")].map((el) => {
    const head = document.getElementById(el.getAttribute("aria-labelledby") ?? "");
    return {
      id: el.id,
      title: el.dataset.rail ?? "",
      text: el.dataset.railDescription ?? (head?.getAttribute("aria-label") ?? head?.textContent ?? "").trim(),
    };
  });

export function SectionRail() {
  const pathname = usePathname();
  const [sections, setSections] = useState<Section[]>([]);
  const railRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const next = readSections();
      setSections((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    const queue = () => {
      frame ||= requestAnimationFrame(read);
    };
    queue();
    const observer = new MutationObserver(queue);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [pathname]);

  useEffect(() => {
    const rail = railRef.current;
    const panel = panelRef.current;
    const els = sections.map(({ id }) => document.getElementById(id)).filter((el) => el !== null);
    if (!rail || !panel || !els.length) return;
    const dots = [...rail.querySelectorAll<HTMLElement>(".section-rail-dot")];
    const links = [...panel.querySelectorAll<HTMLElement>("a")];

    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = innerHeight / 2;
      const rects = els.map((el) => el.getBoundingClientRect());
      const end =
        rects.length > 0 &&
        rects[rects.length - 1].bottom >= mid &&
        scrollY >= document.documentElement.scrollHeight - innerHeight - 1;
      let active = end ? rects.length - 1 : rects.findLastIndex((r) => r.top <= mid);
      const shown = active >= 0 && (end || rects[rects.length - 1].bottom >= mid);
      if (!shown) active = -1;
      rail.toggleAttribute("data-shown", shown);
      dots.forEach((dot, i) => {
        const r = rects[i];
        const progress = end && i === rects.length - 1 ? 1 : Math.min(1, Math.max(0, (mid - r.top) / r.height));
        dot.toggleAttribute("data-active", i === active);
        dot.style.setProperty("--progress", String(progress));
      });
      links.forEach((link, i) => {
        if (i === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      const current = links[Math.max(0, active)];
      panel.style.setProperty("--bar-y", `${current.offsetTop}px`);
      panel.style.setProperty("--bar-h", `${current.offsetHeight}px`);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    panel.addEventListener("toggle", update);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      panel.removeEventListener("toggle", update);
    };
  }, [sections]);

  const jump = (e: MouseEvent<HTMLDivElement>) => {
    const link = (e.target as Element).closest("a");
    if (!link) return;
    e.preventDefault();
    e.currentTarget.hidePopover();
    const target = document.getElementById(link.hash.slice(1));
    if (target) scrollToElement(target);
  };

  if (!sections.length) return null;

  return (
    <div ref={railRef} className="section-rail">
      <button
        type="button"
        popoverTarget="section-rail-panel"
        aria-label="Page sections"
        className="section-rail-button"
      >
        <span className="section-rail-bg glass-pill" />
        <span className="section-rail-icon">
          <i />
          <i />
          <i />
        </span>
        <span className="section-rail-dots">
          {sections.map(({ id }) => (
            <i key={id} className="section-rail-dot" />
          ))}
        </span>
      </button>
      <div
        ref={panelRef}
        id="section-rail-panel"
        popover="auto"
        onClick={jump}
        className="section-rail-panel glass-thick"
      >
        <nav aria-label="Page sections" className="relative">
          <i className="section-rail-bar" />
          <ul>
            {sections.map(({ id, title, text }) => (
              <li key={id}>
                <a href={`#${id}`} className="section-rail-link">
                  <span className="block text-paragraph leading-5 font-semibold text-white">{title}</span>
                  {text && <span className="section-rail-text mt-0.5 block text-paragraph-sm leading-5">{text}</span>}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
