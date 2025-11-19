import Link from "next/link";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { PostCard } from "@/components/marketing/PostCard";
import { getPostBySlugOrId, getPublishedPosts } from "@/lib/posts";
import type { PostDetail } from "@/lib/posts";
import { togglePostLike } from "@/lib/likes";
import {
  ensureMarketingVisitor,
  MARKETING_VISITOR_COOKIE,
  parseMarketingVisitorId,
} from "@/lib/marketing-visitor";

export const dynamic = 'force-dynamic';
export const revalidate = 60;

type BlogIndexProps = {
  searchParams?: Promise<{
    id?: string;
  }>;
};

export default async function BlogIndex({ searchParams }: BlogIndexProps) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const selectedId = resolvedSearchParams?.id?.trim();

  const cookieStore = await cookies();
  const visitorUserId = parseMarketingVisitorId(
    cookieStore.get(MARKETING_VISITOR_COOKIE)?.value,
  );

  // Fetch data with error handling for build/deployment
  let posts: PostDetail[] = [];
  let selectedPost: PostDetail | null = null;

  try {
    const postsPromise = getPublishedPosts(undefined, {
      viewerUserId: visitorUserId ?? null,
    });
    const selectedPostPromise = selectedId
      ? getPostBySlugOrId(selectedId)
      : Promise.resolve<PostDetail | null>(null);

    const results = await Promise.all([
      postsPromise,
      selectedPostPromise,
    ]);
    posts = results[0];
    selectedPost = results[1];
  } catch (error) {
    // Silently fail during build - database may not be available
    // Pages will work at runtime once database is set up
    if (process.env.NODE_ENV === 'development') {
      console.error("Failed to load blog index data", error);
    }
  }

  async function togglePostLikeAction(formData: FormData) {
    "use server";

    const blogId = formData.get("blogId");
    const slug = formData.get("slug");
    const pagePath = formData.get("pagePath");

    if (typeof blogId !== "string" || !blogId.trim()) {
      throw new Error("Blog id is required");
    }

    const userId = await ensureMarketingVisitor();
    await togglePostLike(blogId, userId);

    revalidatePath("/blog");
    if (typeof pagePath === "string" && pagePath.trim()) {
      revalidatePath(pagePath);
    }
    if (typeof slug === "string" && slug.trim()) {
      revalidatePath(`/blog/${slug}`);
    }
  }

  if (posts.length === 0) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-slate-900/50 p-12 text-center shadow-lg">
        <h1 className="text-3xl font-semibold text-white">No posts yet</h1>
        <p className="mt-3 text-sm text-slate-400">
          Publish your first article with Prisma and watch it appear here.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center rounded-full bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {selectedPost && (
        <section className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/60 p-8">
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
              Selected article
            </p>
            <h2 className="text-3xl font-semibold text-white">
              {selectedPost.title}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
              <span className="font-medium text-slate-200">
                {selectedPost.author}
              </span>
              <span>·</span>
              <span>
                {selectedPost.publishedAt
                  ? new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                    }).format(new Date(selectedPost.publishedAt))
                  : "Unpublished"}
              </span>
              <span>·</span>
              <span>{selectedPost.readingTime} min read</span>
            </div>
            {selectedPost.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs font-medium uppercase tracking-wide text-teal-200">
                {selectedPost.tags.map((tag) => (
                  <Link
                    key={tag.slug}
                    href={`/tag/${tag.slug}`}
                    className="rounded-full border border-teal-500/40 bg-teal-500/10 px-3 py-1 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {selectedPost.thumbnail && (
            <div className="relative aspect-16/7 overflow-hidden rounded-3xl border border-white/10">
              <img
                src={selectedPost.thumbnail}
                alt={selectedPost.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="space-y-6 text-base leading-relaxed text-slate-200">
            {selectedPost.content
              .split(/\n{2,}/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)
              .map((paragraph, index) => (
                <p key={index} className="text-slate-300">
                  {paragraph}
                </p>
              ))}
          </div>
        </section>
      )}

      {selectedId && !selectedPost && (
        <div className="rounded-3xl border border-rose-400/40 bg-rose-500/10 p-6 text-sm text-rose-100">
          No article found for id "{selectedId}".
        </div>
      )}

      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-teal-300">
          Bloge journal
        </p>
        <h1 className="text-4xl font-semibold text-white">Latest articles</h1>
        <p className="text-sm text-slate-400">
          Insights on product, engineering, growth, and community – powered by
          Next.js & Prisma.
        </p>
      </header>

      <div className="grid gap-8 md:grid-cols-2">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            toggleLikeAction={togglePostLikeAction}
            likeContextPath="/blog"
          />
        ))}
      </div>
    </div>
  );
}


