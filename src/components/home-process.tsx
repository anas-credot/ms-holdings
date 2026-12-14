"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { SectionTitle } from "@/components/section-title";
import { trackSheen } from "@/components/sheen-list";
import { processSteps, processTitle } from "@/content/process";

const no = (i: number) => String(i + 1).padStart(2, "0");

export function HomeProcess() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = ref.current;
    const side = section?.querySelector<HTMLElement>(".home-process-side");
    const list = section?.querySelector<HTMLElement>(".home-process-steps");
    const steps = [...(section?.querySelectorAll<HTMLElement>("[data-step]") ?? [])];
    if (!section || !side || !list || !steps.length) return;
    let active = -1;
    let frame = 0;
    let travel = 0;
    let rise = 0;
    const show = (i: number) => {
      if (i === active) return;
      active = i;
      section.style.setProperty("--step", String(i));
      steps.forEach((step, k) => step.toggleAttribute("data-on", k === i));
    };
    const update = () => {
      frame = 0;
      const top = side.getBoundingClientRect().top;
      const cut = Math.max(0, top - list.getBoundingClientRect().top);
      list.style.setProperty("--cut", `${Math.round(cut)}px`);
      const line = top + (travel > 0 ? Math.min(1, cut / travel) : 0) * rise;
      const gaps = steps.map((step) => Math.abs(step.getBoundingClientRect().top - line));
      show(gaps.indexOf(Math.min(...gaps)));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    const measure = () => {
      travel = list.offsetHeight - side.offsetHeight;
      rise = Math.max(0, side.offsetHeight - steps[steps.length - 1].offsetHeight);
      update();
    };
    let alive = true;
    measure();
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    document.fonts.ready.then(() => alive && measure());
    section.toggleAttribute("data-live", true);
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      removeEventListener("resize", measure);
      removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <section
      ref={ref}
      id="how-we-work"
      data-rail="How we work"
      data-rail-description="Five clear steps."
      aria-labelledby="home-process"
      style={{ "--steps": processSteps.length } as CSSProperties}
      className="home-process page-x"
    >
      <div>
        <div className="home-process-side">
          <SectionTitle eyebrow="How we work" title={processTitle} id="home-process" />
          <div aria-hidden="true" className="home-process-count">
            <div className="home-process-reel">
              {processSteps.map((_, i) => (
                <span key={i}>{no(i)}</span>
              ))}
            </div>
          </div>
          <div aria-hidden="true" className="home-process-bar">
            <i />
          </div>
        </div>
      </div>
      <ol className="home-process-steps">
        {processSteps.map(({ label, title, body }, i) => (
          <li key={label} data-step onPointerMove={trackSheen} className="home-process-step glass-pill">
            <span aria-hidden="true" className="home-process-no">
              {no(i)}
            </span>
            <p className="eyebrow text-white/42">{label}</p>
            <h3 className="h6 mt-2 max-md:text-[1.25rem] md:mt-2.5 md:max-lg:text-[1.375rem] lg:mt-3 lg:whitespace-nowrap">{title}</h3>
            <p className="mt-5 max-w-160 text-paragraph text-white/66">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
