import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { PostCard } from "@/components/marketing/PostCard";
import { getAllTags, getPostsByTag } from "@/lib/posts";
import { togglePostLike } from "@/lib/likes";
import {
  ensureMarketingVisitor,
  MARKETING_VISITOR_COOKIE,
  parseMarketingVisitorId,
} from "@/lib/marketing-visitor";

export const revalidate = 60;
export const dynamic = "force-dynamic";

export default async function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  const cookieStore = await cookies();
  const visitorUserId = parseMarketingVisitorId(
    cookieStore.get(MARKETING_VISITOR_COOKIE)?.value,
  );

  const [tagList, posts] = await Promise.all([
    getAllTags(),
    getPostsByTag(slug, { viewerUserId: visitorUserId ?? null }),
  ]);

  const tag = tagList.find((item) => item.slug === slug);

  if (!tag) {
    notFound();
  }

  async function togglePostLikeAction(formData: FormData) {
    "use server";

    const blogId = formData.get("blogId");
    const postSlug = formData.get("slug");

    if (typeof blogId !== "string" || !blogId.trim()) {
      throw new Error("Blog id is required");
    }

    const userId = await ensureMarketingVisitor();
    await togglePostLike(blogId, userId);

    revalidatePath(`/tag/${slug}`);
    revalidatePath("/blog");
    if (typeof postSlug === "string" && postSlug.trim()) {
      revalidatePath(`/blog/${postSlug}`);
    }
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
            <PostCard
              key={post.slug}
              post={post}
              toggleLikeAction={togglePostLikeAction}
              likeContextPath={`/tag/${slug}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}


