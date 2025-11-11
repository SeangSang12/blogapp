import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import Link from "next/link";

import { getPostBySlugOrId, getPublishedPosts } from "@/lib/posts";
import {
  COMMENT_COOKIE_NAME,
  createComment,
  deleteComment,
  getCommentsForPostId,
  parseCommentCookie,
  serializeCommentCookie,
  updateComment,
} from "@/lib/comments";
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

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.flatMap((post) => [
    { slug: post.slug },
    { slug: post.id },
  ]);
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

  const comments = await getCommentsForPostId(post.id, visitorUserId);
  const postLikeSummary = await getPostLikeSummary(
    post.id,
    visitorUserId ?? null,
  );
  const myCommentIds = parseCommentCookie(
    cookieStore.get(COMMENT_COOKIE_NAME)?.value,
  );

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

    const store = await cookies();
    const current = new Set(
      parseCommentCookie(store.get(COMMENT_COOKIE_NAME)?.value),
    );

    if (!current.has(id)) {
      throw new Error("You can only edit your own comments.");
    }

    await updateComment({
      id,
      content,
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

    const store = await cookies();
    const current = new Set(
      parseCommentCookie(store.get(COMMENT_COOKIE_NAME)?.value),
    );

    if (!current.has(id)) {
      throw new Error("You can only delete your own comments.");
    }

    current.delete(id);
    store.set(
      COMMENT_COOKIE_NAME,
      serializeCommentCookie(Array.from(current)),
      {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      },
    );

    await deleteComment(id);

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
    <article className="mx-auto max-w-3xl space-y-12">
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
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
            <span className="font-medium text-slate-200">{post.author}</span>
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

      <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-8 text-sm text-slate-300">
        <p className="font-semibold text-white">Enjoyed the article?</p>
        <p className="mt-2">
          Share it with friends or join our newsletter for more deep dives.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-wide text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/10 hover:text-white"
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
              post.title
            )}&url=${encodeURIComponent(
              `${process.env.NEXT_PUBLIC_APP_URL ?? "https://bloge.app"}/blog/${post.slug}`
            )}`}
            target="_blank"
            rel="noreferrer"
          >
            Share on X
          </a>
          <a
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-wide text-slate-200 transition hover:border-white/30 hover:bg-white/10"
            href={`mailto:?subject=${encodeURIComponent(
              post.title
            )}&body=${encodeURIComponent(
              `Thought you might enjoy this read: ${
                process.env.NEXT_PUBLIC_APP_URL ?? "https://bloge.app"
              }/blog/${post.slug}`
            )}`}
          >
            Email to a friend
          </a>
        </div>
      </section>

      <CommentsSection
        comments={comments}
        myCommentIds={myCommentIds}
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
  );
}


