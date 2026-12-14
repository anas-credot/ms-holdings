"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { Button } from "@/components/button";
import { SectionTitle } from "@/components/section-title";
import { trackSheen } from "@/components/sheen-list";
import { faqIntro, faqs, faqTitle, type FaqPart } from "@/content/faq";

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

function toggle(event: MouseEvent<HTMLElement>) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const item = event.currentTarget.parentElement;
  const body = item?.querySelector<HTMLElement>(".home-faq-a");
  if (!(item instanceof HTMLDetailsElement) || !body) return;
  event.preventDefault();
  const from = item.open ? body.offsetHeight : 0;
  for (const animation of body.getAnimations()) animation.cancel();
  if (item.open && !item.hasAttribute("data-closing")) {
    item.toggleAttribute("data-closing", true);
    const shut = body.animate({ height: [`${from}px`, "0px"] }, { duration: 500, easing: EASE, fill: "forwards" });
    shut.onfinish = () => {
      item.open = false;
      item.removeAttribute("data-closing");
      shut.cancel();
    };
    return;
  }
  item.removeAttribute("data-closing");
  item.open = true;
  body.animate({ height: [`${from}px`, `${body.scrollHeight}px`] }, { duration: 700, easing: EASE });
}

function Part({ part }: { part: FaqPart }) {
  if (typeof part === "string") return part;
  return part.href.startsWith("/") ? <Link href={part.href}>{part.label}</Link> : <a href={part.href}>{part.label}</a>;
}

export function HomeFaq() {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const items = [...(list.current?.children ?? [])];
    const show = (item: Element) => {
      io.unobserve(item);
      whole.unobserve(item);
      item.toggleAttribute("data-shown", true);
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting || entry.boundingClientRect.top < 0) show(entry.target);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const whole = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.intersectionRatio >= 1) show(entry.target);
      },
      { threshold: 1 },
    );
    for (const item of items) {
      io.observe(item);
      whole.observe(item);
    }
    return () => {
      io.disconnect();
      whole.disconnect();
    };
  }, []);

  return (
    <section id="faqs" data-rail="FAQs" data-rail-description="Questions about MS Holdings?" aria-labelledby="home-faq" className="home-faq page-x py-20 md:py-25 lg:py-30">
      <div className="home-faq-title">
        <SectionTitle eyebrow="FAQs" title={faqTitle} id="home-faq" />
        <p className="mt-5 max-w-100 text-paragraph text-white/66 lg:mt-6.25">{faqIntro}</p>
        <Button href="/contact-us" className="mt-8 lg:mt-10">
          Contact us
        </Button>
      </div>
      <div ref={list} className="home-faq-list">
        {faqs.map(({ question, answer }, i) => (
          <details
            key={question}
            onPointerMove={trackSheen}
            style={{ "--delay": `${Math.min(i, 5) * 60}ms` } as CSSProperties}
            className="home-faq-item glass-pill"
          >
            <summary onClick={toggle} className="home-faq-q">
              <span>{question}</span>
              <i aria-hidden="true" className="home-faq-icon" />
            </summary>
            <div className="home-faq-a">
              <p>
                {answer.map((part, k) => (
                  <Part key={k} part={part} />
                ))}
              </p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
