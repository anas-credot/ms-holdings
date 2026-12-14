import Image from "next/image";
import { GlowField } from "@/components/glow-field";
import { HomeHeroLens } from "@/components/home-hero-lens";
import { HomeHeroLink } from "@/components/home-hero-link";

const ROWS = 3;
const REPEATS = 6;

export function HomeHero() {
  return (
    <section className="home-hero relative isolate h-svh">
      <GlowField />
      <div className="home-hero-scene">
        <div aria-hidden="true" className="home-hero-caption">
          {Array.from({ length: ROWS }, (_, row) => (
            <div key={row} className="home-hero-caption-row">
              <div className="home-hero-caption-track">
                {Array.from({ length: REPEATS }, (_, i) => (
                  <span key={i}>MS Holdings</span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="home-hero-mark">
          <div className="home-hero-mark-frame">
            <HomeHeroLens />
            <Image
              data-still
              data-loader-wait
              src="/images/home-hero-mark-glass.webp"
              alt=""
              fill
              preload
              fetchPriority="high"
              draggable={false}
              sizes="(orientation: portrait) 92vw, 56vw"
              quality={85}
              className="home-hero-mark-img"
            />
          </div>
        </div>
        <h1 className="sr-only">Where vision endures, and legacy defines the future</h1>
      </div>
      <div className="home-hero-cta">
        <HomeHeroLink />
      </div>
    </section>
  );
}
