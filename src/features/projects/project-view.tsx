import Link from "next/link";
import { richBodies } from "@/features/writing/post-view";
import { posts, type Project } from "@/lib/content";

export function ProjectView({ project }: { project: Project }) {
  const post = posts.find((p) => p.id === project.writeup);
  const Writeup = post ? richBodies[post.id] : undefined;

  return (
    <article className="mx-auto w-full max-w-[40rem] px-6 py-12">
      <Link href="/projects" className="font-mono text-sm text-muted no-underline hover:text-fg">
        &larr; Projects
      </Link>

      <h1 className="title mt-8 text-3xl">{project.title}</h1>
      <p className="mt-2 font-mono text-xs text-muted">
        {[project.year, ...project.tags].join(" · ")}
      </p>
      <p className="mt-6">{project.description}</p>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-1 font-mono text-sm">
        {project.links.map((link) => (
          <li key={link.href}>
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      {project.pdf ? (
        <iframe
          src={project.pdf}
          title={`${project.title} (PDF)`}
          className="relative left-1/2 mt-8 h-[92vh] w-[min(72rem,calc(100vw-3rem))] -translate-x-1/2 rounded-md border border-line"
        />
      ) : null}

      {post ? (
        <section className="mt-10 border-t border-line pt-8">
          <h2 className="title text-2xl">{post.fullTitle ?? post.title}</h2>
          <div className="post-body mt-6">
            {Writeup ? <Writeup /> : post.body?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>
      ) : null}

      <Link
        href="/projects"
        className="mt-12 inline-block font-mono text-sm text-muted no-underline hover:text-fg"
      >
        &larr; Projects
      </Link>
    </article>
  );
}
