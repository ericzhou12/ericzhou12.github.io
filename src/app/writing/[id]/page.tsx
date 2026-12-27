import { existsSync } from "node:fs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/features/writing/post-view";
import { movedPosts, posts, profile } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...posts.map(({ id }) => id), ...Object.keys(movedPosts)].map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = posts.find((entry) => entry.id === (movedPosts[id] ?? id));
  if (!post) return {};

  const title = post.fullTitle ?? post.title;
  const url = `/writing/${post.id}/`;
  // Cards are screenshots made by scripts/og-images.mjs; a post without one gets the small text card.
  const image = `/og/${post.id}.png`;
  const images = existsSync(`public${image}`)
    ? [{ url: image, width: 1200, height: 630, alt: title }]
    : undefined;

  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: post.summary,
      url,
      siteName: profile.name,
      authors: [profile.name],
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description: post.summary,
      images,
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;

  // A static export has no server redirects, so an old address is a page that forwards the browser.
  if (movedPosts[id]) {
    const href = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/writing/${movedPosts[id]}/`;
    return (
      <p className="mx-auto w-full max-w-[40rem] px-6 py-12">
        <meta httpEquiv="refresh" content={`0; url=${href}`} />
        <link rel="canonical" href={href} />
        This post has moved <a href={href}>here</a>.
      </p>
    );
  }

  const post = posts.find((entry) => entry.id === id);
  if (!post) notFound();

  return <PostView post={post} />;
}
