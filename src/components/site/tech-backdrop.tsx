"use client";

import { useEffect, useRef } from "react";

/**
 * Cursor reactive high tech backdrop: drifting grid, orbiting glow nodes and a
 * spotlight that follows the pointer. Purely decorative and pointer-events
 * none, so it never interferes with clicks or keyboard navigation. Disabled
 * for visitors who prefer reduced motion.
 */
export function TechBackdrop() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let frame = 0;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      root.dataset.active = "true";
    };
    const onLeave = () => {
      root.dataset.active = "false";
    };

    const render = () => {
      // eased follow so the glow trails the cursor smoothly
      currentX += (targetX - currentX) * 0.09;
      currentY += (targetY - currentY) * 0.09;
      root.style.setProperty("--cursor-x", `${currentX}px`);
      root.style.setProperty("--cursor-y", `${currentY}px`);
      frame = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} className="tech-backdrop" aria-hidden="true">
      <span className="tech-backdrop__grid" />
      <span className="tech-backdrop__scan" />
      <span className="tech-backdrop__orbit tech-backdrop__orbit--one" />
      <span className="tech-backdrop__orbit tech-backdrop__orbit--two" />
      <span className="tech-backdrop__glow" />
      <span className="tech-backdrop__spark tech-backdrop__spark--1" />
      <span className="tech-backdrop__spark tech-backdrop__spark--2" />
      <span className="tech-backdrop__spark tech-backdrop__spark--3" />
      <span className="tech-backdrop__spark tech-backdrop__spark--4" />
    </div>
  );
}

/** Lightweight animated cursor ring; hidden on touch devices and for reduced motion. */
export function AnimatedCursor() {
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const ringRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let frame = 0;
    let visible = false;

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
      }
      dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

      const interactive = (event.target as HTMLElement | null)?.closest(
        "a, button, input, select, textarea, label, [role='button']",
      );
      ring.dataset.hover = interactive ? "true" : "false";
    };

    const onLeave = () => {
      visible = false;
      dot.style.opacity = "0";
      ring.style.opacity = "0";
    };

    const render = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      frame = requestAnimationFrame(render);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    frame = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <span ref={dotRef} className="tech-cursor-dot" aria-hidden="true" />
      <span ref={ringRef} className="tech-cursor-ring" data-hover="false" aria-hidden="true" />
    </>
  );
}
