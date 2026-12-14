"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { RailArrows, useCardRail } from "@/components/card-rail";
import { SectionTitle } from "@/components/section-title";
import { TextLink } from "@/components/text-link";
import { insights, insightsTitle } from "@/content/insights";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { bezel: 0.9, scale: 30, blur: 2.4, saturate: 1.7 };

export function HomeInsights() {
  const section = useRef<HTMLElement>(null);
  const { list, edges, go, drag } = useCardRail<HTMLUListElement>();

  useEffect(() => {
    if (!section.current) return;
    const glass = [...section.current.querySelectorAll<HTMLElement>(".btn-glass")].map((item) =>
      liquidGlass(item, LENS),
    );
    return () => glass.forEach((release) => release());
  }, []);

  return (
    <section
      ref={section}
      id="insights"
      data-rail="Insights"
      data-rail-description="Ideas for growth."
      aria-labelledby="home-insights"
      className="home-insights pt-20 md:pt-25 lg:pt-30"
    >
      <div className="page-x relative flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between md:gap-8">
        <SectionTitle eyebrow="Insights" title={insightsTitle} id="home-insights" className="min-w-0 max-w-200" />
        <div className="hidden shrink-0 items-center gap-8 md:flex">
          <TextLink href="/insights">All insights</TextLink>
          <RailArrows controls="home-insights-cards" noun="insight" edges={edges} go={go} className="flex" />
        </div>
      </div>
      <ul
        ref={list}
        id="home-insights-cards"
        role="list"
        aria-label="Latest insights"
        tabIndex={0}
        onPointerDown={drag}
        className="card-rail"
      >
        {insights.map(({ slug, href, title, date, iso, place, tags, image }) => (
          <li key={slug} className="home-insights-card">
            <Link href={href} draggable={false} data-cursor-media className="home-insights-link">
              <span className="home-insights-media">
                <Image
                  src={image}
                  alt=""
                  fill
                  draggable={false}
                  sizes="(min-width: 64rem) 540px, (min-width: 48rem) 440px, 82vw"
                  className="object-cover object-top"
                />
                <time dateTime={iso} className="home-insights-badge glass-pill">
                  <i aria-hidden="true" />
                  {date}
                </time>
              </span>
              <span className="eyebrow mt-4.5 block text-white/66">{place}</span>
              <h3 className="mt-1.5 font-display text-xl/7 font-medium tracking-[-0.025em] text-balance md:text-[1.375rem]/8">
                {title}
              </h3>
              <span className="mt-3 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span key={tag} className="home-insights-tag">
                    {tag}
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="page-x mt-8 md:hidden">
        <TextLink href="/insights">All insights</TextLink>
      </div>
    </section>
  );
}
