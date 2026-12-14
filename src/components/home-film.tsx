"use client";

import { useEffect, useRef, useState } from "react";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { bezel: 0.9, scale: 30, blur: 2.4, saturate: 1.7 };
const PIN = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";

export function HomeFilm() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const wanted = useRef(true);
  const primed = useRef(false);
  const sync = useRef(() => {});
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const root = section.current;
    const box = stage.current;
    const film = frame.current;
    const clip = video.current;
    if (!root || !box || !film || !clip || !toggle.current) return;
    const release = liquidGlass(toggle.current, LENS);
    const pin = matchMedia(PIN);
    if (!primed.current) {
      primed.current = true;
      wanted.current = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    clip.muted = true;
    let near = false;
    let seen = false;
    let p = NaN;
    let last = 0;
    let frameId = 0;

    sync.current = () => {
      const go = seen && wanted.current && !document.hidden;
      if (go && clip.paused) clip.play().catch(() => {});
      if (!go && !clip.paused) clip.pause();
    };

    const reset = () => {
      film.style.transform = "";
      p = NaN;
    };

    const fit = () =>
      root.style.setProperty("--film-gap", pin.matches ? `${(box.clientHeight - film.offsetHeight) / 2}px` : "0px");
    fit();
    const resized = new ResizeObserver(fit);
    resized.observe(box);
    resized.observe(film);

    const tick = (now: number) => {
      frameId = 0;
      if (!near) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1;
      last = now;
      if (pin.matches) {
        const h = box.clientHeight;
        const top = box.parentElement!.getBoundingClientRect().top;
        const target = -top / h;
        p = Number.isNaN(p) ? target : p + (target - p) * (1 - Math.exp(-6.93 * dt));
        if (Math.abs(target - p) < 0.0005) p = target;
        const shrink = Math.min(1, Math.max(0, (p + 0.21) / 0.21));
        const grow = Math.min(1, Math.max(0, (p - 0.15) / 0.25));
        film.style.transform = `translate3d(0, ${(((h - film.offsetHeight) / 2) * shrink).toFixed(2)}px, 0) scale(${(1 - 0.15 * shrink + 0.15 * grow).toFixed(4)})`;
      }
      frameId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!frameId && near) {
        last = 0;
        frameId = requestAnimationFrame(tick);
      }
    };

    const nearby = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near && clip.preload !== "auto") clip.preload = "auto";
        start();
      },
      { rootMargin: "100% 0px" },
    );
    const view = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting;
        sync.current();
      },
      { threshold: 0.2 },
    );
    nearby.observe(root);
    view.observe(film);
    const change = () => {
      reset();
      fit();
      sync.current();
      start();
    };
    pin.addEventListener("change", change);
    const visibility = () => sync.current();
    document.addEventListener("visibilitychange", visibility);
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    clip.addEventListener("play", on);
    clip.addEventListener("pause", off);

    return () => {
      cancelAnimationFrame(frameId);
      nearby.disconnect();
      view.disconnect();
      resized.disconnect();
      pin.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
      clip.removeEventListener("play", on);
      clip.removeEventListener("pause", off);
      release();
    };
  }, []);

  const flip = () => {
    wanted.current = !playing;
    sync.current();
  };

  return (
    <section ref={section} id="film" aria-label="MS Holdings film" className="home-film py-20 md:py-25 lg:py-30">
      <div className="home-film-track">
        <div ref={stage} className="home-film-stage">
          <div className="page-x">
            <div
              ref={frame}
              data-cursor-media
              data-cursor-label={playing ? "Pause" : "Play"}
              onClick={(e) => {
                if (!(e.target as Element).closest("button")) flip();
              }}
              className="home-film-frame"
            >
              <video
                ref={video}
                muted
                loop
                playsInline
                disableRemotePlayback
                preload="none"
                poster="/images/ms-holdings-film-poster.webp"
                aria-label="MS Holdings film"
                width={1920}
                height={1080}
                className="home-film-video"
              >
                <source src="/videos/ms-holdings-film.mp4" type='video/mp4; codecs="hvc1"' />
                <source src="/videos/ms-holdings-film.webm" type="video/webm" />
              </video>
              <button
                ref={toggle}
                type="button"
                aria-label={playing ? "Pause film" : "Play film"}
                onClick={flip}
                className="home-film-toggle btn-glass glass-pill"
              >
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  {playing ? <path d="M4.5 3h2.25v10H4.5zM9.25 3h2.25v10H9.25z" /> : <path d="M5 2.75v10.5L13.25 8z" />}
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
