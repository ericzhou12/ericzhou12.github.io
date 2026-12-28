"use client";

import { useEffect, useRef } from "react";

const SPEED = 0.35;
const DAMPING = 0.978;
const STEP_MS = 1000 / 60;

const glyph = (level: number) =>
  level < 0.08 ? " " : level < 0.3 ? "." : level < 0.6 ? "-" : level < 1 ? "~" : "≈";

/**
 * Top-down water drawn as a grid of characters. A height field follows the wave equation, so a
 * poke (the cursor, or a `splash` window event with client x/y) spreads as rings; a slow swell
 * of drifting crests is added on top. Elements marked data-dry are kept clear.
 */
export function Water() {
  const ref = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const pre = ref.current;
    const host = pre?.parentElement;
    if (!pre || !host) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let cellW = 8;
    let cellH = 14;
    let height = new Float32Array(0);
    let before = new Float32Array(0);
    let grain = new Float32Array(0);
    let dry = new Uint8Array(0);

    const paint = (seconds: number) => {
      const lines: string[] = [];
      for (let y = 0; y < rows; y++) {
        let line = "";
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          if (dry[i]) {
            line += " ";
            continue;
          }
          // Thin wavy crest lines, shown only inside slowly drifting patches so they read as broken swell.
          const crest = Math.sin(y * 0.9 + 1.8 * Math.sin(x * 0.045 + seconds * 0.2) + seconds * 0.45);
          const patch =
            Math.sin(x * 0.06 + y * 0.37 - seconds * 0.3) + Math.sin(x * 0.023 - y * 0.11 + seconds * 0.17);
          const swell = Math.min(crest - 0.7, patch - 0.8) * 2 - grain[i] * 0.25;
          line += glyph(Math.max(swell, 0) + height[i]);
        }
        lines.push(line);
      }
      pre.textContent = lines.join("\n");
    };

    const measure = () => {
      const probe = document.createElement("span");
      probe.textContent = "0".repeat(40);
      pre.textContent = "";
      pre.appendChild(probe);
      const style = getComputedStyle(pre);
      cellW = probe.getBoundingClientRect().width / 40 || 8;
      cellH = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.05;

      const box = host.getBoundingClientRect();
      cols = Math.ceil(box.width / cellW);
      rows = Math.ceil(box.height / cellH);
      height = new Float32Array(cols * rows);
      before = new Float32Array(cols * rows);
      grain = Float32Array.from({ length: cols * rows }, Math.random);
      dry = new Uint8Array(cols * rows);

      for (const element of host.querySelectorAll("[data-dry]")) {
        const rect = element.getBoundingClientRect();
        const x0 = Math.max(0, Math.floor((rect.left - box.left) / cellW) - 1);
        const x1 = Math.min(cols - 1, Math.ceil((rect.right - box.left) / cellW));
        const y0 = Math.max(0, Math.floor((rect.top - box.top) / cellH));
        const y1 = Math.min(rows - 1, Math.ceil((rect.bottom - box.top) / cellH) - 1);
        for (let y = y0; y <= y1; y++) dry.fill(1, y * cols + x0, y * cols + x1 + 1);
      }
      if (still) paint(0);
    };

    // With `rim`, the water dips under the point and is pushed up in a ring around it, so the
    // disturbance shows at once instead of only after the first wave has travelled outward.
    const poke = (clientX: number, clientY: number, amount: number, radius: number, rim = false) => {
      const box = host.getBoundingClientRect();
      const px = clientX - box.left;
      const py = clientY - box.top;
      const x0 = Math.max(1, Math.floor((px - radius) / cellW));
      const x1 = Math.min(cols - 2, Math.ceil((px + radius) / cellW));
      const y0 = Math.max(1, Math.floor((py - radius) / cellH));
      const y1 = Math.min(rows - 2, Math.ceil((py + radius) / cellH));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const distance = Math.hypot((x + 0.5) * cellW - px, (y + 0.5) * cellH - py) / radius;
          if (distance >= 1) continue;
          const shape = rim
            ? Math.exp(-(((distance - 0.65) / 0.22) ** 2)) - 0.8 * Math.max(0, 1 - distance / 0.45)
            : 1 - distance * distance;
          height[y * cols + x] += amount * shape;
        }
      }
    };

    // Cells are taller than wide, so the vertical term is scaled to keep rings round on screen.
    const step = () => {
      const vertical = (cellW / cellH) ** 2;
      for (let y = 1; y < rows - 1; y++) {
        for (let x = 1; x < cols - 1; x++) {
          const i = y * cols + x;
          const here = height[i];
          const spread =
            height[i - 1] + height[i + 1] - 2 * here + (height[i - cols] + height[i + cols] - 2 * here) * vertical;
          before[i] = (2 * here - before[i] + SPEED * spread) * DAMPING;
        }
      }
      [height, before] = [before, height];
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    if (still) return () => observer.disconnect();

    let last: { x: number; y: number } | null = null;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const from = last ?? { x: event.clientX, y: event.clientY };
      const gap = Math.hypot(event.clientX - from.x, event.clientY - from.y);
      const points = Math.min(24, Math.max(1, Math.round(gap / (cellW * 1.5))));
      for (let n = 1; n <= points; n++) {
        const t = n / points;
        poke(from.x + (event.clientX - from.x) * t, from.y + (event.clientY - from.y) * t, 0.09, cellW * 3, true);
      }
      last = { x: event.clientX, y: event.clientY };
    };
    const leave = () => {
      last = null;
    };
    const splash = (event: Event) => {
      const { x, y } = (event as CustomEvent<{ x: number; y: number }>).detail;
      poke(x, y, -2.5, cellW * 5);
    };

    let frame = 0;
    let previous = performance.now();
    let owed = 0;
    const tick = (now: number) => {
      owed = Math.min(owed + now - previous, STEP_MS * 3);
      previous = now;
      for (; owed >= STEP_MS; owed -= STEP_MS) step();
      paint(now / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("splash", splash);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("splash", splash);
    };
  }, []);

  return <pre ref={ref} aria-hidden className="ascii absolute inset-0 overflow-hidden" />;
}
