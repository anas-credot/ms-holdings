"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LogoMark } from "@/components/brand/logo";
import { reachOrbit } from "@/components/home-reach-orbit";
import { SectionTitle } from "@/components/section-title";
import { trackSheen } from "@/components/sheen-list";
import { TextLink } from "@/components/text-link";
import { reachIntro, reachStats, reachTitle } from "@/content/reach";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { bezel: 0.9, scale: 30, blur: 2.4, saturate: 1.7 };
const PHONE = "(max-width: 47.98rem)";

const subscribe = (change: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

const icon = {
  close: "M5 5l10 10M15 5L5 15",
  prev: "M12 4l-6 6 6 6",
  next: "M8 4l6 6-6 6",
};

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4 fill-none stroke-current stroke-[1.6]">
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeReach() {
  const ref = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof reachOrbit>>(null);
  const phone = useSyncExternalStore(
    subscribe,
    () => matchMedia(PHONE).matches,
    () => false,
  );
  const [open, setOpen] = useState<number | null>(null);
  const [last, setLast] = useState(0);
  const refocus = useRef("");
  const active = open ?? (phone ? 0 : null);
  const shown = active ?? last;
  const stat = reachStats[shown];

  useEffect(() => {
    const orbit = ref.current;
    const stage = orbit?.querySelector<HTMLElement>(".home-reach-stage");
    const canvas = orbit?.querySelector("canvas");
    const core = orbit?.querySelector<HTMLElement>(".home-reach-core");
    const card = orbit?.querySelector<HTMLElement>(".home-reach-detail");
    if (!orbit || !stage || !canvas || !core || !card) return;
    const pills = [...orbit.querySelectorAll<HTMLElement>(".home-reach-place")];
    engine.current = reachOrbit(orbit, stage, canvas, pills, card, (i) => {
      setLast(i);
      setOpen((current) => (current === i && !matchMedia(PHONE).matches ? null : i));
    });
    const release = liquidGlass(core, LENS);
    return () => {
      engine.current?.stop();
      engine.current = null;
      release();
    };
  }, []);

  useEffect(() => {
    engine.current?.select(active ?? -1);
  }, [active]);

  useEffect(() => {
    if (active === null || phone) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (document.getElementById("home-reach-card")?.contains(document.activeElement))
        ref.current?.querySelectorAll<HTMLElement>(".home-reach-pill")[active]?.focus();
      setOpen(null);
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [active, phone]);

  useEffect(() => {
    if (!refocus.current) return;
    document.querySelector<HTMLElement>(`#home-reach-card [aria-label="${refocus.current}"]`)?.focus();
    refocus.current = "";
  }, [shown]);

  const choose = (i: number) => {
    setLast(i);
    setOpen(active === i && !phone ? null : i);
  };
  const step = (d: number, button: HTMLButtonElement) => {
    refocus.current = document.activeElement === button ? (button.getAttribute("aria-label") ?? "") : "";
    choose((shown + d + reachStats.length) % reachStats.length);
  };
  const close = () => {
    ref.current?.querySelectorAll<HTMLElement>(".home-reach-pill")[shown]?.focus();
    setOpen(null);
  };

  return (
    <section id="our-reach" data-rail="Our reach" data-rail-description="Connecting across borders." aria-labelledby="home-reach" className="pt-20 md:pt-25 lg:pt-30">
      <div className="page-x relative">
        <SectionTitle eyebrow="Our reach" title={reachTitle} id="home-reach" />
        <p className="mt-5 max-w-180 text-paragraph text-white/66 lg:mt-6.25">{reachIntro}</p>
        <TextLink href="/founder" className="mt-5 lg:mt-6.25">
          Meet the founder
        </TextLink>
      </div>
      <div ref={ref} className="home-reach-orbit">
        <div className="home-reach-stage">
          <canvas aria-hidden="true" className="home-reach-canvas" />
          <div aria-hidden="true" className="home-reach-core glass-pill">
            <LogoMark />
          </div>
        </div>
        <ul className="home-reach-places page-x">
          {reachStats.map(({ value, label }, i) => (
            <li key={label} className="home-reach-place">
              <button
                type="button"
                aria-pressed={active === i}
                aria-controls="home-reach-card"
                onClick={() => choose(i)}
                onPointerMove={trackSheen}
                className="home-reach-pill glass-pill"
              >
                <i aria-hidden="true" className="home-reach-dot" />
                <span className="home-reach-value">{value}</span>
                <span className="home-reach-label">{label}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="home-reach-detail max-md:page-x">
          <div
            id="home-reach-card"
            aria-live="polite"
            data-open={active === null ? undefined : true}
            onPointerMove={trackSheen}
            className="home-reach-card glass-pill"
          >
            <button type="button" aria-label="Close" onClick={close} className="home-reach-icon home-reach-close">
              <Icon d={icon.close} />
            </button>
            <div key={shown} className="home-reach-pane">
              <p className="eyebrow text-white/50 md:pr-12">{stat.ring}</p>
              <p className="home-reach-big">{stat.value}</p>
              <h3 className="h6 mt-1.5 max-md:text-[1.25rem] md:max-lg:text-[1.375rem]">{stat.label}</h3>
              {stat.cite ? (
                <figure className="mt-4">
                  <blockquote className="text-paragraph-sm text-white/66">“{stat.body}”</blockquote>
                  <figcaption className="mt-2 text-paragraph-sm text-white/50">{stat.cite}</figcaption>
                </figure>
              ) : (
                <p className="mt-4 text-paragraph-sm text-white/66">{stat.body}</p>
              )}
              <p className="eyebrow mt-5 text-white/50">{stat.list}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {stat.items.map((item) => (
                  <li key={item} className="home-reach-chip">
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between gap-4">
                {stat.link ? <TextLink href={stat.link.href}>{stat.link.label}</TextLink> : <span />}
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous figure"
                    onClick={(event) => step(-1, event.currentTarget)}
                    className="home-reach-icon"
                  >
                    <Icon d={icon.prev} />
                  </button>
                  <button
                    type="button"
                    aria-label="Next figure"
                    onClick={(event) => step(1, event.currentTarget)}
                    className="home-reach-icon"
                  >
                    <Icon d={icon.next} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
