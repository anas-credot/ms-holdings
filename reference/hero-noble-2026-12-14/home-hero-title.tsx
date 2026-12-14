import type { CSSProperties } from "react";

const ROWS = [
  ["Where vision", ""],
  ["", "endures,"],
  ["and", "legacy"],
  ["defines", "the future"],
];
const PARTS = ROWS.flat().filter(Boolean);

const delay = (seed: number, i: number) =>
  Math.round(100 + seed * 40 + i * 85 + ((Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233)) * 43758.5453) % 1) * 140);

export function HomeHeroTitle() {
  return (
    <h1 aria-label={PARTS.join(" ")} className="home-hero-title">
      {ROWS.map((row) => (
        <span key={row.join()} className="home-hero-title-row">
          {row.map(
            (part, side) =>
              part && (
                <span key={part} aria-hidden="true" data-side={side ? "end" : "start"} className="home-hero-title-part">
                  {[...part].map((ch, i) =>
                    ch === " " ? (
                      " "
                    ) : (
                      <span key={i} style={{ "--d": `${delay(PARTS.indexOf(part) + 1, i)}ms` } as CSSProperties}>
                        {ch}
                      </span>
                    ),
                  )}
                </span>
              ),
          )}
        </span>
      ))}
    </h1>
  );
}
