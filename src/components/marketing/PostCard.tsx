import Link from "next/link";

import type { PostSummary } from "@/lib/posts";

type PostCardProps = {
  post: PostSummary;
  variant?: "default" | "featured";
};

export function PostCard({ post, variant = "default" }: PostCardProps) {
  const isFeatured = variant === "featured";
  return (
    <article
      className={`relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-lg backdrop-blur transition hover:-translate-y-1 hover:shadow-2xl ${
        isFeatured ? "lg:col-span-2" : ""
      }`}
    >
      {post.thumbnail && (
        <div
          className={`relative w-full ${
            isFeatured ? "aspect-16/7" : "aspect-video"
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
        <p className="text-base text-slate-300">{post.excerpt}</p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3 px-8 pb-8 text-sm text-slate-400">
        <span className="font-medium text-slate-200">{post.author}</span>
        {post.tags.slice(0, 3).map((tag) => (
          <Link
            key={tag.slug}
            href={`/tag/${tag.slug}`}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-wide text-teal-300 transition hover:border-teal-400 hover:text-teal-200"
          >
            #{tag.name}
          </Link>
        ))}
      </div>
    </article>
  );
}

