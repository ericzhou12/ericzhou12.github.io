import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectView } from "@/features/projects/project-view";
import { projects } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: projects.find((project) => project.id === id)?.title };
}

export default async function ProjectPage({ params }: Props) {
  const { id } = await params;
  const project = projects.find((entry) => entry.id === id);
  if (!project) notFound();

  return <ProjectView project={project} />;
}
