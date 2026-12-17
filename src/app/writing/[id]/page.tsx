import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/features/writing/post-view";
import { movedPosts, posts } from "@/lib/content";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...posts.map(({ id }) => id), ...Object.keys(movedPosts)].map((id) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: posts.find((post) => post.id === (movedPosts[id] ?? id))?.title };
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
