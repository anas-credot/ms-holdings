"use client";

import { Fragment, useEffect, useRef, useState } from "react";

type SectionTitleProps = {
  title: string;
  eyebrow?: string;
  as?: "h1" | "h2" | "h3";
  id?: string;
  start?: number;
  className?: string;
};

export function SectionTitle({ title, eyebrow, as: Tag = "h2", id, start = 0.85, className }: SectionTitleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        let line = -1;
        let top = -Infinity;
        for (const word of el.querySelectorAll<HTMLElement>(".section-title-word")) {
          if (word.offsetTop > top) {
            line += 1;
            top = word.offsetTop;
          }
          word.style.setProperty("--delay", `${line * 80}ms`);
        }
        setShown(true);
      },
      { rootMargin: `0px 0px ${Math.round((start - 1) * 100)}% 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [start]);

  return (
    <div ref={ref} data-shown={shown || undefined} className={className}>
      {eyebrow && <p className="eyebrow section-title-eyebrow">{eyebrow}</p>}
      <Tag id={id} aria-label={title.replaceAll("\n", " ")} className={eyebrow ? "h2 mt-2 md:mt-2.5 lg:mt-3" : "h2"}>
        {title.split("\n").map((line, l) => (
          <span key={l} className="block">
            {line.split(" ").map((word, i) => (
              <Fragment key={i}>
                {i > 0 && " "}
                <span aria-hidden="true" className="section-title-word">
                  <span>{word}</span>
                </span>
              </Fragment>
            ))}
          </span>
        ))}
      </Tag>
    </div>
  );
}
