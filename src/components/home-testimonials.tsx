"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { RailArrows, useCardRail } from "@/components/card-rail";
import { SectionTitle } from "@/components/section-title";
import { testimonials, videoTestimonial } from "@/content/testimonials";
import { liquidGlass } from "@/lib/liquid-glass";

const LENS = { bezel: 0.9, scale: 30, blur: 2.4, saturate: 1.7 };

export function HomeTestimonials() {
  const section = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const clip = useRef<HTMLVideoElement>(null);
  const { list, edges, go, drag } = useCardRail<HTMLUListElement>();

  useEffect(() => {
    if (!section.current) return;
    const glass = [...section.current.querySelectorAll<HTMLElement>(".glass-pill")].map((item) =>
      liquidGlass(item, LENS),
    );
    return () => glass.forEach((release) => release());
  }, []);

  const play = () => {
    dialog.current?.showModal();
    clip.current?.play().catch(() => {});
  };

  const cards = testimonials.map(({ entity, service, quote, body, name, role, avatar }) => (
    <li key={entity} className="home-testimonials-card glass-pill">
      <figure className="flex flex-1 flex-col">
        <p className="eyebrow text-current/66">
          {entity} · {service}
        </p>
        <blockquote className="mt-2 md:mt-2.5 lg:mt-3">
          <p className="font-display text-xl/7 font-medium tracking-[-0.025em] md:text-[1.375rem]/7.5 lg:text-2xl/8">
            “{quote}”
          </p>
          <p className="mt-5 text-paragraph-lg text-current/66">{body}</p>
        </blockquote>
        <figcaption className="mt-auto flex items-end gap-4 pt-12.5">
          <Image
            src={avatar}
            alt=""
            width={56}
            height={56}
            draggable={false}
            className="size-14 shrink-0 rounded-full object-cover"
          />
          <span className="min-w-0">
            <span className="block font-display text-lg/6 font-medium tracking-[-0.025em] md:leading-6.5 lg:text-xl/7">
              {name}
            </span>
            <span className="mt-1.25 block text-paragraph-sm text-current/66">{role}</span>
          </span>
        </figcaption>
      </figure>
    </li>
  ));

  const video = (
    <li key="video" className="home-testimonials-video">
      <figure>
        <Image
          src={videoTestimonial.poster}
          alt=""
          fill
          draggable={false}
          sizes="(min-width: 80rem) 460px, (min-width: 48rem) 440px, 84vw"
          className="object-cover object-[50%_30%]"
        />
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`Play video testimonial from ${videoTestimonial.name}`}
          onClick={play}
          data-cursor-media
          className="home-testimonials-play"
        >
          <span data-cursor-link className="btn-glass glass-pill h-11 w-17">
            <svg viewBox="0 0 18 18" aria-hidden="true" className="size-4.5">
              <path
                d="M5 3.2v11.6a.6.6 0 0 0 .9.5l9.3-5.8a.6.6 0 0 0 0-1L5.9 2.7a.6.6 0 0 0-.9.5Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </button>
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 z-3 flex items-end gap-4 p-6 md:p-8">
          <Image
            src={videoTestimonial.poster}
            alt=""
            width={56}
            height={56}
            draggable={false}
            className="size-14 shrink-0 rounded-full object-cover object-[50%_25%]"
          />
          <span className="min-w-0">
            <span className="block font-display text-lg/6 font-medium tracking-[-0.025em] md:leading-6.5 lg:text-xl/7">
              {videoTestimonial.name}
            </span>
            <span className="mt-1.25 block text-paragraph-sm text-current/66">{videoTestimonial.role}</span>
          </span>
        </figcaption>
      </figure>
    </li>
  );

  return (
    <section
      ref={section}
      id="testimonials"
      data-rail="Testimonials"
      data-rail-description="Client perspectives."
      aria-labelledby="home-testimonials"
      className="home-testimonials pt-20 md:pt-25 lg:pt-30"
    >
      <div className="page-x relative flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between md:gap-8">
        <SectionTitle
          eyebrow="Testimonials"
          title="In the words of the families, founders, and enterprises we serve"
          id="home-testimonials"
          className="min-w-0 max-w-245"
        />
        <RailArrows
          controls="home-testimonials-cards"
          noun="testimonial"
          edges={edges}
          go={go}
          className="hidden shrink-0 md:flex"
        />
      </div>
      <ul
        ref={list}
        id="home-testimonials-cards"
        role="list"
        aria-label="Client testimonials"
        tabIndex={0}
        onPointerDown={drag}
        data-cursor-media
        className="card-rail mt-10 md:mt-12.5 lg:mt-15"
      >
        {[cards[0], video, ...cards.slice(1)]}
      </ul>
      <dialog
        ref={dialog}
        aria-label={`Video testimonial from ${videoTestimonial.name}`}
        onClose={() => clip.current?.pause()}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="home-testimonials-dialog"
      >
        <video ref={clip} controls playsInline preload="none" poster={videoTestimonial.still}>
          <source src={videoTestimonial.video} type="video/mp4" />
        </video>
        <button
          type="button"
          aria-label="Close video"
          onClick={() => dialog.current?.close()}
          className="home-testimonials-close btn-glass glass-pill size-11"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
            <path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </dialog>
    </section>
  );
}
