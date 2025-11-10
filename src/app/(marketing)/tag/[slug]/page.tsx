import { notFound } from "next/navigation";

import { PostCard } from "@/components/marketing/PostCard";
import { getAllTags, getPostsByTag } from "@/lib/posts";

export const revalidate = 60;

export async function generateStaticParams() {
  const tags = await getAllTags();
  return tags.map((tag) => ({ slug: tag.slug }));
}

export default async function TagPage({
  params,
}: {
  params: { slug: string };
}) {
  const { slug } = params;
  const [tagList, posts] = await Promise.all([
    getAllTags(),
    getPostsByTag(slug),
  ]);

  const tag = tagList.find((item) => item.slug === slug);

  if (!tag) {
    notFound();
  }

  return (
    <div className="space-y-10">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
          Tagged
        </p>
        <h1 className="text-4xl font-semibold text-white">#{tag.name}</h1>
        <p className="text-sm text-slate-400">
          {posts.length} curated{" "}
          {posts.length === 1 ? "story" : "stories"} around #{tag.name}.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="rounded-3xl border border-white/10 bg-slate-900/50 p-8 text-sm text-slate-400">
          We haven&apos;t published content for this tag yet. Check back soon!
        </p>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}


