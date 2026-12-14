"use client";

import { useState, type FormEvent } from "react";
import { newsletterLine } from "@/content/footer";

export function FooterSubscribe() {
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <div className="site-footer-subscribe">
      <h2 id="footer-newsletter" className="eyebrow text-white/60">
        Newsletter
      </h2>
      <p className="mt-3 max-w-90 text-paragraph-sm text-white/72">{newsletterLine}</p>
      <form aria-labelledby="footer-newsletter" onSubmit={submit} className="site-footer-field glass-pill">
        <label htmlFor="footer-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          placeholder="Enter your email"
          onInput={() => setSent(false)}
        />
        <button type="submit" className="btn-solid">
          <span className="relative z-5">Submit</span>
        </button>
      </form>
      <p role="status" className="site-footer-note">
        {sent ? "Thanks. Sign-ups aren't connected yet, so nothing was sent." : ""}
      </p>
    </div>
  );
}
