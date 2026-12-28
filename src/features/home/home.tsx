import Image from "next/image";
import { about, profile } from "@/lib/content";
import portrait from "./portrait.png";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const links = [
  { label: "GitHub", href: profile.github },
  { label: "LinkedIn", href: profile.linkedin },
  { label: "CV", href: `${basePath}${profile.cv}` },
];

export function Home() {
  return (
    <section className="mx-auto flex w-full max-w-[40rem] flex-1 flex-col justify-center px-6 py-16">
      <div className="flex flex-col gap-6 sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-10">
        <Image
          src={portrait}
          alt={`Portrait of ${profile.name}`}
          priority
          className="size-32 shrink-0 rounded-full object-cover object-top sm:size-36"
        />
        <div>
          <h1 className="title text-5xl sm:text-6xl">{profile.name}</h1>
          <p className="mt-4 text-muted">{profile.headline}</p>
        </div>
      </div>
      <div className="mt-8 space-y-4">
        {about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-8 font-mono text-sm">
        <a href={`mailto:${profile.email}`} className="no-underline">
          {profile.email}
        </a>
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
        {links.map(({ label, href }) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
