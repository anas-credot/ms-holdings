import { Fragment } from "react";

const ROWS = [
  ["Where vision", "endures, and"],
  ["legacy defines", "the future"],
];

export function HomeHeroTitle() {
  return (
    <h1 id="home-title" aria-label={ROWS.flat().join(" ")} data-shown className="home-hero-title">
      {ROWS.map((row) => (
        <span key={row[0]} className="home-hero-title-row">
          {row.map((half) => (
            <span key={half} className="home-hero-title-half">
              {half.split(" ").map((word, i) => (
                <Fragment key={word}>
                  {i > 0 && " "}
                  <span aria-hidden="true" className="section-title-word">
                    <span>{word}</span>
                  </span>
                </Fragment>
              ))}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
