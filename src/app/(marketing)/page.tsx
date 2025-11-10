import Link from "next/link";

import { PostCard } from "@/components/marketing/PostCard";
import { getAllTags, getPublishedPosts } from "@/lib/posts";

export const revalidate = 60;

export default async function Home() {
  const [posts, tags] = await Promise.all([
    getPublishedPosts(7),
    getAllTags(),
  ]);

  const [featured, ...rest] = posts;

  return (
    <div className="space-y-16">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-slate-900 via-slate-900 to-slate-800 px-10 py-16 shadow-xl">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 max-w-md bg-[radial-gradient(circle,rgba(20,184,166,0.35),transparent_55%)] blur-2xl md:block" />
        <div className="relative z-10 grid gap-12 md:grid-cols-[1.1fr_0.9fr] md:items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/50 bg-teal-500/10 px-4 py-1 text-sm font-medium text-teal-200">
              Fresh stories every week
            </span>
            <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Dive into product, engineering, and creative insights from the
              Bloge collective.
            </h1>
            <p className="max-w-xl text-lg text-slate-300">
              Curated essays, tutorials, and breakdowns from builders shipping
              world-class experiences with Next.js and Prisma.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/blog"
                className="rounded-full bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                Explore articles
              </Link>
              <Link
                href="#latest"
                className="text-sm font-medium text-teal-200 transition hover:text-white"
              >
                Browse latest posts →
              </Link>
            </div>
          </div>
          {featured && (
            <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/50 p-6 shadow-lg backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-teal-300">
                Featured
              </p>
              <h2 className="text-2xl font-semibold text-white">
                {featured.title}
              </h2>
              <p className="text-sm text-slate-300">{featured.excerpt}</p>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <span>{featured.author}</span>
                <span>·</span>
                <span>{featured.readingTime} min read</span>
              </div>
              <Link
                href={`/blog/${featured.slug}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-teal-200 transition hover:text-white"
              >
                Read the full story →
              </Link>
            </div>
          )}
        </div>
      </section>

      <section id="latest" className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold text-white">
              Latest highlights
            </h2>
            <p className="text-sm text-slate-400">
              Stories crafted by the Bloge team and friends from the community.
            </p>
          </div>
          <Link
            href="/blog"
            className="text-sm font-semibold text-teal-200 transition hover:text-white"
          >
            View all articles
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {featured && <PostCard post={featured} variant="featured" />}
          {rest.slice(0, 3).map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section
        id="categories"
        className="grid gap-6 rounded-3xl border border-white/5 bg-slate-900/50 p-10 md:grid-cols-[1.2fr_0.8fr]"
      >
        <div className="space-y-4">
          <h2 className="text-3xl font-semibold text-white">Top tags</h2>
          <p className="text-sm text-slate-400">
            Follow topics you care about. Content is hand-picked and delivered
            weekly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {tags.slice(0, 12).map((tag) => (
            <Link
              key={tag.slug}
              href={`/tag/${tag.slug}`}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/10 hover:text-white"
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      </section>

      {rest.length > 3 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-white">More to explore</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {rest.slice(3).map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        </section>
      )}

      <section
        id="about"
        className="overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-slate-900 via-slate-900 to-slate-950 px-10 py-12"
      >
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div className="space-y-4">
            <h2 className="text-3xl font-semibold text-white">
              Built for curious builders.
            </h2>
            <p className="text-sm text-slate-300">
              Bloge is a knowledge hub for developers, designers, and makers who
              care about crafting polished digital experiences. Expect deep
              dives into scalable architectures, design systems, product
              thinking, and the human side of shipping software.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-8 text-sm text-slate-300">
            <p className="font-semibold text-white">
              Join 10,000+ readers staying ahead of the curve.
            </p>
            <p className="mt-3 text-slate-400">
              Get our monthly digest of best reads, templates, and exclusive
              roundtables with industry leaders.
            </p>
            <form className="mt-6 flex flex-col gap-3 sm:flex-row">
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-full border border-white/10 bg-slate-950/60 px-5 py-3 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
                required
              />
              <button
                type="submit"
                className="rounded-full bg-teal-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
