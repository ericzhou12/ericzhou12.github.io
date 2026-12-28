"use client";

import { useEffect, useRef } from "react";

const STAGES = ["o", "。", "."];
const LIFE_MS = 1500;
const EVERY_MS = 140;
const MAX = 28;

type Bubble = { element: HTMLSpanElement; x: number; y: number; born: number; sway: number; drift: number; rise: number };

/** A steady stream of bubbles from the cursor while it is in the water; each rises, shrinks through STAGES and fades. */
export function Bubbles() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = ref.current;
    if (!layer || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let bubbles: Bubble[] = [];
    let frame = 0;
    let lastTime = 0;
    let cursor: { x: number; y: number } | null = null;

    const tick = (now: number) => {
      if (cursor && now - lastTime >= EVERY_MS && bubbles.length < MAX) {
        lastTime = now;
        const element = document.createElement("span");
        element.className = "bubble";
        layer.appendChild(element);
        bubbles.push({
          element,
          // Offset by about half a glyph so the bubble leaves the pointer's tip, not the arrow's body.
          x: cursor.x - 3 + (Math.random() - 0.5) * 8,
          y: cursor.y - 11,
          drift: (Math.random() - 0.5) * 44,
          born: now,
          sway: Math.random() * 6.28,
          rise: 35 + Math.random() * 65,
        });
      }

      bubbles = bubbles.filter((bubble) => {
        const age = (now - bubble.born) / LIFE_MS;
        if (age >= 1) {
          bubble.element.remove();
          return false;
        }
        const stage = STAGES[Math.floor(age * STAGES.length)];
        if (bubble.element.textContent !== stage) bubble.element.textContent = stage;
        const x = bubble.x + age * bubble.drift + Math.sin(age * 7 + bubble.sway) * 5;
        bubble.element.style.transform = `translate(${x}px, ${bubble.y - age * bubble.rise}px)`;
        bubble.element.style.opacity = String(Math.min(1, (1 - age) * 1.6));
        return true;
      });
      frame = cursor || bubbles.length ? requestAnimationFrame(tick) : 0;
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const box = layer.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      cursor = x < 0 || y < 0 || x > box.width || y > box.height ? null : { x, y };
      if (cursor && !frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => {
      cursor = null;
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      for (const bubble of bubbles) bubble.element.remove();
    };
  }, []);

  return <div ref={ref} aria-hidden className="ascii absolute inset-0 overflow-hidden" />;
}
