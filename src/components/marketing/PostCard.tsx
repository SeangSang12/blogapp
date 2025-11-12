import Link from "next/link";
import { Heart } from "lucide-react";

import type { PostSummary } from "@/lib/posts";

type PostCardProps = {
  post: PostSummary;
  variant?: "default" | "featured";
  toggleLikeAction?: (formData: FormData) => Promise<void>;
  likeContextPath?: string;
};

export function PostCard({
  post,
  variant = "default",
  toggleLikeAction,
  likeContextPath,
}: PostCardProps) {
  const isFeatured = variant === "featured";
  return (
    <article
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-lg backdrop-blur transition hover:-translate-y-1 hover:shadow-2xl ${isFeatured ? "lg:col-span-2" : ""
        }`}
    >
      {post.thumbnail && (
        <div
          className={`relative w-full ${isFeatured ? "aspect-16/7" : "aspect-video"
            }`}
        >
          <img
            src={post.thumbnail}
            alt={post.title}
            className="absolute inset-0 h-full w-full object-cover"
            loading={isFeatured ? "eager" : "lazy"}
          />
          <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-950/40 to-transparent" />
        </div>
      )}
      <div className="space-y-4 px-8 pb-6 pt-6">
        <div className="flex flex-wrap items-center gap-3 text-sm text-slate-300">
          {post.category && (
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
              {post.category}
            </span>
          )}
          <span className="text-slate-400">
            {post.publishedAt
              ? new Intl.DateTimeFormat("en", {
                dateStyle: "medium",
              }).format(new Date(post.publishedAt))
              : "Draft"}
          </span>
          <span className="text-slate-500">·</span>
          <span className="text-slate-300">{post.readingTime} min read</span>
        </div>
        <h3 className="text-2xl font-semibold text-white">
          <Link href={`/blog/${post.id}`} className="hover:text-teal-300">
            {post.title}
          </Link>
        </h3>
        <p className="text-base text-slate-300">
          {post.excerpt}
          {post.excerpt.trim().endsWith("…") ? null : "…"}{" "}
          <span>
            <Link
              href={`/blog/${post.slug}`}
              className="text-sm font-semibold text-red-500 hover:text-red-600"
            >
              Read more →
            </Link>
          </span>
        </p>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4 px-8 pb-8 text-sm text-slate-400">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-medium text-slate-200">{post.author}</span>
          {post.tags.slice(0, 3).map((tag) => (
            <Link
              key={tag.slug}
              href={`/tag/${tag.slug}`}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-wide text-teal-300 transition hover:border-teal-400 hover:text-teal-200"
            >
              {tag.name}
            </Link>
          ))}
        </div>
        {toggleLikeAction ? (
          <form action={toggleLikeAction} className="flex items-center">
            <input type="hidden" name="blogId" value={post.id} />
            <input type="hidden" name="slug" value={post.slug} />
            {likeContextPath ? (
              <input type="hidden" name="pagePath" value={likeContextPath} />
            ) : null}
            <button
              type="submit"
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${post.viewerHasLiked
                  ? "border-teal-400/60 bg-teal-500/15 text-teal-200 hover:border-teal-300 hover:bg-teal-500/25"
                  : "border-white/10 bg-white/5 text-slate-200 hover:border-white/30 hover:bg-white/10 hover:text-white"
                }`}
              aria-pressed={post.viewerHasLiked}
            >
              <Heart
                className={`h-4 w-4 ${post.viewerHasLiked ? "text-teal-300" : "text-slate-300"
                  }`}
                fill={post.viewerHasLiked ? "currentColor" : "none"}
              />
              <span>{post.likeCount.toLocaleString()}</span>
            </button>
          </form>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
            <Heart className="h-4 w-4 text-slate-300" fill="none" />
            <span>{post.likeCount.toLocaleString()}</span>
          </div>
        )}
      </div>
    </article>
  );
}

