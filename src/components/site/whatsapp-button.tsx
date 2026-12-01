"use client";

import { useEffect, useState } from "react";
import { WhatsAppGlyph } from "@/components/brand/social-icons";
import { whatsappLink } from "@/lib/utils";

/**
 * Floating WhatsApp contact. Perfectly circular, and on every scroll
 * direction change it performs a "water drop" landing: it detaches, stretches
 * with a droplet trail and settles with a small bounce.
 */
export function WhatsAppFloat({ number, brandName }: { number: string; brandName: string }) {
  const [dropping, setDropping] = useState(false);

  useEffect(() => {
    if (!number) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lastY = window.scrollY;
    let timer: number | undefined;

    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < 40) return;
      lastY = y;
      setDropping(false);
      window.clearTimeout(timer);
      // rAF-free reflow so the animation can restart on repeated scrolls
      window.requestAnimationFrame(() => setDropping(true));
      timer = window.setTimeout(() => setDropping(false), 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
    };
  }, [number]);

  if (!number) return null;

  return (
    <div className={`wa-drop fixed bottom-5 right-5 z-40 ${dropping ? "is-dropping" : ""}`} aria-live="polite">
      <a
        href={whatsappLink(number, `Hello ${brandName}, I would like to ask about your services.`)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        title="Chat on WhatsApp"
        className="wa-drop__button"
      >
        <WhatsAppGlyph className="h-7 w-7" />
      </a>
      <span className="wa-drop__ripple" aria-hidden="true" />
    </div>
  );
}
