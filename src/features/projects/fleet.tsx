"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Project } from "@/lib/content";

// Top-down boat: bow on the left, cabin and outboard at the stern on the right.
// Each row is [bow, fill, cabin, stern]; the fill repeats to stretch the hull to the title's width.
const BOAT = [
  ["   .:#", "#", "", "######:.  "],
  [" .:#' ", "=", " [##] ", "'#. "],
  ["<##   ", "=", " [##] ", " #]="],
  [" ':#. ", "=", " [##] ", ".#' "],
  ["   ':#", "#", "", "######:'  "],
];

const PAINT = ["#b4534a", "#3f7f86", "#c0913a", "#5b74a6", "#6d8a55"];

export function Fleet({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [launched, setLaunched] = useState<string | null>(null);

  if (projects.length === 0) {
    return <p className="text-muted">Nothing afloat yet.</p>;
  }

  return (
    <ul className="flex flex-wrap content-start gap-x-16 gap-y-14">
      {projects.map((project, i) => {
        const active = project.id === launched;
        const href = `/projects/${project.id}`;
        return (
          <li key={project.id}>
            <Link
              href={href}
              onClick={(event) => {
                // Plain clicks let the bob and splash play before navigating; modified clicks open as usual.
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                const hull = event.currentTarget.querySelector(".boat")?.getBoundingClientRect();
                if (hull) {
                  const detail = { x: hull.left + hull.width / 2, y: hull.top + hull.height / 2 };
                  window.dispatchEvent(new CustomEvent("splash", { detail }));
                }
                setLaunched(project.id);
                setTimeout(() => router.push(href), 650);
              }}
              className="group block text-left no-underline"
            >
              <span
                key={active ? 1 : 0}
                aria-hidden
                data-dry
                className={`boat block min-w-[22ch] whitespace-pre ${active ? "boat-bob" : "boat-drift"}`}
                style={
                  active
                    ? undefined
                    : { animationDelay: `${-i * 1.7}s`, animationDuration: `${5 + (i % 3)}s` }
                }
              >
                {BOAT.map(([bow, fill, cabin, stern]) => (
                  <span key={bow} className="flex">
                    <span>{bow}</span>
                    <span className={`boat-hull ${cabin ? "boat-deck" : ""}`}>{fill.repeat(200)}</span>
                    <span style={{ color: PAINT[i % PAINT.length] }}>{cabin}</span>
                    <span>{stern}</span>
                  </span>
                ))}
              </span>
              <span data-dry className="mt-3 block w-fit font-medium">
                {project.title}
              </span>
            </Link>
            <p data-dry className="mt-1 w-fit font-mono text-xs text-muted">
              {project.tags.join(" · ")}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
