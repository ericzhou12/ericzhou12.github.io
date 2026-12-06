"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Project } from "@/lib/content";

// Top-down hull: bow on the left, flat stern on the right.
// Each row is [bow, stern]; the hull between them stretches to the title's width.
const BOAT = [
  [" .:", ":. "],
  ["<##", "##]"],
  [" ':", ":' "],
];
const HULL = "#".repeat(200);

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
                // Plain clicks let the bob and ripple play before navigating; modified clicks open as usual.
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
                event.preventDefault();
                setLaunched(project.id);
                setTimeout(() => router.push(href), 450);
              }}
              className="group block text-left no-underline"
            >
              <span className="relative block">
                {active ? <span aria-hidden className="ripple" /> : null}
                <span
                  key={active ? 1 : 0}
                  aria-hidden
                  className={`boat block min-w-[15ch] whitespace-pre ${active ? "boat-bob" : "boat-drift"}`}
                  style={
                    active
                      ? undefined
                      : { animationDelay: `${-i * 1.7}s`, animationDuration: `${5 + (i % 3)}s` }
                  }
                >
                  {BOAT.map(([bow, stern]) => (
                    <span key={bow} className="flex">
                      <span>{bow}</span>
                      <span className="boat-hull">{HULL}</span>
                      <span>{stern}</span>
                    </span>
                  ))}
                </span>
              </span>
              <span className="mt-3 block font-medium">{project.title}</span>
            </Link>
            <p className="mt-1 font-mono text-xs text-muted">{project.tags.join(" · ")}</p>
          </li>
        );
      })}
    </ul>
  );
}
