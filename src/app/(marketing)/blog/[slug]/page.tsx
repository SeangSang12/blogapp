import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import Link from "next/link";
import { Facebook, Heart, Instagram, Twitter } from "lucide-react";

import { getPostBySlugOrId, getPublishedPosts, getMostReadPosts } from "@/lib/posts";
import { getAllCategories } from "@/lib/categories";
import {
  COMMENT_COOKIE_NAME,
  createComment,
  deleteComment,
  getCommentsForPostId,
  parseCommentCookie,
  serializeCommentCookie,
  updateComment,
} from "@/lib/comments";
import { getCurrentUser } from "@/lib/auth-helpers";
import { CommentsSection } from "@/components/marketing/CommentsSection";
import {
  ensureMarketingVisitor,
  MARKETING_VISITOR_COOKIE,
  parseMarketingVisitorId,
} from "@/lib/marketing-visitor";
import {
  getPostLikeSummary,
  toggleCommentLike,
  togglePostLike,
} from "@/lib/likes";

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  try {
    const posts = await getPublishedPosts();
    return posts.flatMap((post) => [
      { slug: post.slug },
      { slug: post.id },
    ]);
  } catch (error) {
    // During build/deployment, database may not be available
    // Return empty array to allow build to continue
    // Pages will be generated on-demand at runtime
    if (process.env.NODE_ENV === 'development') {
      console.warn('Could not generate static params for blog posts during build:', error);
    }
    return [];
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;
  const postResult = await getPostBySlugOrId(slug);
  if (!postResult) {
    notFound();
  }
  const post = postResult;

  const cookieStore = await cookies();
  const visitorUserId = parseMarketingVisitorId(
    cookieStore.get(MARKETING_VISITOR_COOKIE)?.value,
  );

  const [
    comments,
    postLikeSummary,
    mostReadPostsRaw,
    featuredPostsRaw,
    categoriesRaw,
    currentUser,
  ] = await Promise.all([
    getCommentsForPostId(post.id, visitorUserId),
    getPostLikeSummary(post.id, visitorUserId ?? null),
    getMostReadPosts(5, {
      viewerUserId: visitorUserId ?? null,
    }),
    getPublishedPosts(5, {
      viewerUserId: visitorUserId ?? null,
    }),
    getAllCategories(),
    getCurrentUser(),
  ]);
  const myCommentIds = parseCommentCookie(
    cookieStore.get(COMMENT_COOKIE_NAME)?.value,
  );
  const mostReadPosts = mostReadPostsRaw
    .filter((item) => item.id !== post.id)
    .slice(0, 4);
  const featuredPosts = featuredPostsRaw
    .filter((item) => item.id !== post.id)
    .slice(0, 3);
  const categories = categoriesRaw
    .filter((category) => category.postCount > 0)
    .sort((a, b) => b.postCount - a.postCount)
    .slice(0, 6);

  async function createCommentAction(formData: FormData) {
    "use server";

    const email = formData.get("email");
    const content = formData.get("content");
    const name = formData.get("name");
    const parentId = formData.get("parentId");

    if (typeof email !== "string" || !email.trim()) {
      throw new Error("Email is required to comment");
    }

    if (typeof content !== "string" || !content.trim()) {
      throw new Error("Comment cannot be empty");
    }

    const comment = await createComment({
      blogId: post.id,
      name: typeof name === "string" ? name : null,
      email,
      content,
      parentId:
        typeof parentId === "string" && parentId.trim().length > 0
          ? parentId
          : null,
    });

    const store = await cookies();
    const current = parseCommentCookie(store.get(COMMENT_COOKIE_NAME)?.value);
    current.push(comment.id.toString());
    store.set(COMMENT_COOKIE_NAME, serializeCommentCookie(current), {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    revalidatePath(`/blog/${slug}`);
    if (post.slug !== slug) {
      revalidatePath(`/blog/${post.slug}`);
    }
    if (post.id !== slug) {
      revalidatePath(`/blog/${post.id}`);
    }
    revalidatePath("/blog");
  }

  async function updateCommentAction(formData: FormData) {
    "use server";

    const id = formData.get("id");
    const content = formData.get("content");

    if (typeof id !== "string" || !id.trim()) {
      throw new Error("Comment id is required");
    }

    if (typeof content !== "string" || !content.trim()) {
      throw new Error("Comment cannot be empty");
    }

    // Get current user if authenticated
    const user = await getCurrentUser();
    const userId = user?.id;
    const userRole = user?.role;

    // For non-authenticated users, check cookie-based ownership
    if (!user) {
      const store = await cookies();
      const current = new Set(
        parseCommentCookie(store.get(COMMENT_COOKIE_NAME)?.value),
      );

      if (!current.has(id)) {
        throw new Error("You can only edit your own comments.");
      }
    }

    await updateComment({
      id,
      content,
      userId,
      userRole,
    });

    revalidatePath(`/blog/${slug}`);
    if (post.slug !== slug) {
      revalidatePath(`/blog/${post.slug}`);
    }
    if (post.id !== slug) {
      revalidatePath(`/blog/${post.id}`);
    }
    revalidatePath("/blog");
  }

  async function deleteCommentAction(formData: FormData) {
    "use server";

    const id = formData.get("id");

    if (typeof id !== "string" || !id.trim()) {
      throw new Error("Comment id is required");
    }

    // Get current user if authenticated
    const user = await getCurrentUser();
    const userId = user?.id;
    const userRole = user?.role;

    // For non-authenticated users, check cookie-based ownership
    if (!user) {
      const store = await cookies();
      const current = new Set(
        parseCommentCookie(store.get(COMMENT_COOKIE_NAME)?.value),
      );

      if (!current.has(id)) {
        throw new Error("You can only delete your own comments.");
      }

      // Update cookie for non-authenticated users
      current.delete(id);
      store.set(
        COMMENT_COOKIE_NAME,
        serializeCommentCookie(Array.from(current)),
        {
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
        },
      );
    }

    await deleteComment(id, userId, userRole);

    revalidatePath(`/blog/${slug}`);
    if (post.slug !== slug) {
      revalidatePath(`/blog/${post.slug}`);
    }
    if (post.id !== slug) {
      revalidatePath(`/blog/${post.id}`);
    }
    revalidatePath("/blog");
  }

  async function togglePostLikeAction(formData: FormData) {
    "use server";

    const slug = formData.get("slug");
    const blogId = formData.get("blogId");

    if (typeof blogId !== "string" || !blogId.trim()) {
      throw new Error("Blog id is required");
    }

    const userId = await ensureMarketingVisitor();
    await togglePostLike(blogId, userId);

    revalidatePath(`/blog/${slug}`);
    if (post.slug !== slug) {
      revalidatePath(`/blog/${post.slug}`);
    }
    if (post.id !== slug) {
      revalidatePath(`/blog/${post.id}`);
    }
    revalidatePath("/blog");
  }

  async function toggleCommentLikeAction(formData: FormData) {
    "use server";

    const slug = formData.get("slug");
    const commentId = formData.get("commentId");

    if (typeof commentId !== "string" || !commentId.trim()) {
      throw new Error("Comment id is required");
    }

    const userId = await ensureMarketingVisitor();
    await toggleCommentLike(commentId, userId);

    revalidatePath(`/blog/${slug}`);
    if (post.slug !== slug) {
      revalidatePath(`/blog/${post.slug}`);
    }
    if (post.id !== slug) {
      revalidatePath(`/blog/${post.id}`);
    }
    revalidatePath("/blog");
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-12 lg:flex-row">
      <article className="flex-1 space-y-12">
        {post.thumbnail && (
          <div className="relative aspect-16/7 overflow-hidden rounded-3xl border border-white/10">
            <img
              src={post.thumbnail}
              alt={post.title}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        )}
        <header className="space-y-6">
          <div className="flex gap-3 text-sm text-slate-400">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-teal-200 transition hover:text-white"
            >
              ← Back to blog
            </Link>
          </div>
          <div className="space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
              {post.category ?? "Bloge journal"}
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-white">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-400">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-slate-200">
                  {post.author}
                </span>
                <span>·</span>
                <span>
                  {post.publishedAt
                    ? new Intl.DateTimeFormat("en", {
                        dateStyle: "medium",
                      }).format(new Date(post.publishedAt))
                    : "Unpublished"}
                </span>
                <span>·</span>
                <span>{post.readingTime} min read</span>
                {post.views > 0 && (
                  <>
                    <span>·</span>
                    <span>{post.views.toLocaleString()} views</span>
                  </>
                )}
              </div>
              <form
                action={togglePostLikeAction}
                className="inline-flex items-center"
              >
                <input type="hidden" name="blogId" value={post.id} />
                <input type="hidden" name="slug" value={post.slug} />
                <button
                  type="submit"
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                    postLikeSummary.viewerHasLiked
                      ? "border-teal-400/60 bg-teal-500/15 text-teal-200 hover:border-teal-300 hover:bg-teal-500/25"
                      : "border-white/10 bg-white/5 text-slate-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
                  }`}
                  aria-pressed={postLikeSummary.viewerHasLiked}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      postLikeSummary.viewerHasLiked
                        ? "text-teal-300"
                        : "text-slate-300"
                    }`}
                    fill={
                      postLikeSummary.viewerHasLiked ? "currentColor" : "none"
                    }
                  />
                  <span>{postLikeSummary.count.toLocaleString()}</span>
                </button>
              </form>
            </div>
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 text-xs font-medium uppercase tracking-wide text-teal-200">
                {post.tags.map((tag) => (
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
        </header>

        <div className="space-y-6 text-base leading-relaxed text-slate-200">
          {post.content
            .split(/\n{2,}/)
            .map((paragraph) => paragraph.trim())
            .filter(Boolean)
            .map((paragraph, index) => (
              <p key={index} className="text-slate-300">
                {paragraph}
              </p>
            ))}
        </div>

        <section className="rounded-3xl bg-[#25c1cf] p-8 text-white shadow-lg shadow-teal-900/30">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <p className="text-lg font-semibold">Enjoyed this article?</p>
              <p className="text-sm text-white/80">
                Follow us on your favorite platform for fresh stories, tips, and behind-the-scenes updates.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  post.title,
                )}&url=${encodeURIComponent(
                  `${
                    process.env.NEXT_PUBLIC_APP_URL ?? "https://bloge.app"
                  }/blog/${post.slug}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Share on Twitter"
                className="grid h-12 w-12 place-items-center rounded-full bg-white/15 transition hover:bg-white/25"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                  `${
                    process.env.NEXT_PUBLIC_APP_URL ?? "https://bloge.app"
                  }/blog/${post.slug}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Share on Facebook"
                className="grid h-12 w-12 place-items-center rounded-full bg-white/15 transition hover:bg-white/25"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://www.instagram.com/blogeapp"
                target="_blank"
                rel="noreferrer"
                aria-label="Visit us on Instagram"
                className="grid h-12 w-12 place-items-center rounded-full bg-white/15 transition hover:bg-white/25"
              >
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>
        </section>

        <CommentsSection
          comments={comments}
          myCommentIds={myCommentIds}
          currentUser={currentUser}
          createCommentAction={createCommentAction}
          updateCommentAction={updateCommentAction}
          deleteCommentAction={deleteCommentAction}
          postSlug={post.slug}
          postId={post.id}
          postLikeSummary={postLikeSummary}
          togglePostLikeAction={togglePostLikeAction}
          toggleCommentLikeAction={toggleCommentLikeAction}
        />
      </article>

      {(mostReadPosts.length > 0 ||
        featuredPosts.length > 0 ||
        categories.length > 0) && (
        <aside className="lg:sticky lg:top-24 lg:w-80">
          <div className="flex flex-col gap-6">
            {mostReadPosts.length > 0 && (
              <div className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
                <h2 className="text-xl font-semibold text-white">Most Read</h2>
                <div className="space-y-5">
                  {mostReadPosts.map((item) => (
                    <Link
                      key={item.id}
                      href={`/blog/${item.slug}`}
                      className="group flex gap-4"
                    >
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-800">
                        {item.thumbnail ? (
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-slate-100 transition duration-200 group-hover:text-teal-200">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {(item.category ?? "Bloge journal") +
                            " · " +
                            item.readingTime +
                            " min read"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {featuredPosts.length > 0 && (
              <div className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
                <h2 className="text-xl font-semibold text-white">
                  Featured Posts
                </h2>
                <div className="space-y-5">
                  {featuredPosts.map((item) => (
                    <Link
                      key={item.id}
                      href={`/blog/${item.slug}`}
                      className="group block overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40 transition duration-200 hover:border-teal-400/40"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        {item.thumbnail ? (
                          <img
                            src={item.thumbnail}
                            alt={item.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-slate-800 text-xs font-semibold uppercase tracking-wide text-slate-400">
                            No image
                          </div>
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-slate-950/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-teal-200">
                          {item.category ?? "Bloge journal"}
                        </span>
                      </div>
                      <div className="space-y-2 p-4">
                        <p className="text-xs text-slate-400">
                          {item.publishedAt
                            ? new Intl.DateTimeFormat("en", {
                                dateStyle: "medium",
                              }).format(new Date(item.publishedAt))
                            : "Unpublished"}
                        </p>
                        <p className="text-sm font-semibold leading-snug text-slate-100 transition group-hover:text-teal-200">
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {categories.length > 0 && (
              <div className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
                <h2 className="text-xl font-semibold text-white">Categories</h2>
                <div className="space-y-3">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/category/${category.slug}`}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:border-teal-300 hover:bg-teal-500/10 hover:text-white"
                    >
                      <span>{category.name}</span>
                      <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-teal-200">
                        {category.postCount.toLocaleString()}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  );
}


