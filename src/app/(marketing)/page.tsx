import Link from "next/link";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { PostCard } from "@/components/marketing/PostCard";
import { HeroActions } from "@/components/marketing/HeroActions";
import { getFollowerStats, getRecentFollowerHighlights } from "@/lib/followers";
import { getAllTags, getPublishedPosts } from "@/lib/posts";
import type { PostDetail } from "@/lib/posts";
import { prisma } from "@/lib/prisma";
import { togglePostLike } from "@/lib/likes";
import {
  ensureMarketingVisitor,
  MARKETING_VISITOR_COOKIE,
  parseMarketingVisitorId,
} from "@/lib/marketing-visitor";

export const dynamic = 'force-dynamic';
export const revalidate = 60;

export default async function Home() {
  const cookieStore = await cookies();
  const visitorUserId = parseMarketingVisitorId(
    cookieStore.get(MARKETING_VISITOR_COOKIE)?.value,
  );

  // Fetch data with error handling for build/deployment
  let posts: PostDetail[] = [];
  let tags: { name: string; slug: string }[] = [];
  let categories: FeaturedCategory[] = [];
  let followerHighlights: Awaited<ReturnType<typeof getRecentFollowerHighlights>> = [];
  let followerStats: Awaited<ReturnType<typeof getFollowerStats>> = {
    totalConnections: 0,
    uniqueFollowers: 0,
    uniqueCreators: 0,
  };

  try {
    const results = await Promise.all([
      getPublishedPosts(7, { viewerUserId: visitorUserId ?? null }),
      getAllTags(),
      fetchTopCategories(),
      getRecentFollowerHighlights(6),
      getFollowerStats(),
    ]);
    posts = results[0];
    tags = results[1];
    categories = results[2];
    followerHighlights = results[3];
    followerStats = results[4];
  } catch (error) {
    // Silently fail during build - database may not be available
    // Pages will work at runtime once database is set up
    if (process.env.NODE_ENV === 'development') {
      console.error("Failed to load home page data", error);
    }
  }

  const [featured, ...rest] = posts;

  async function togglePostLikeAction(formData: FormData) {
    "use server";

    const blogId = formData.get("blogId");
    const slug = formData.get("slug");

    if (typeof blogId !== "string" || !blogId.trim()) {
      throw new Error("Blog id is required");
    }

    const userId = await ensureMarketingVisitor();
    await togglePostLike(blogId, userId);

    revalidatePath("/");
    revalidatePath("/blog");
    if (typeof slug === "string" && slug.trim()) {
      revalidatePath(`/blog/${slug}`);
    }
  }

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
            <HeroActions />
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
          {featured && (
            <PostCard
              post={featured}
              variant="featured"
              toggleLikeAction={togglePostLikeAction}
              likeContextPath="/"
            />
          )}
          {rest.slice(0, 3).map((post: PostDetail) => (
            <PostCard
              key={post.slug}
              post={post}
              toggleLikeAction={togglePostLikeAction}
              likeContextPath="/"
            />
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
          {tags.slice(0, 12).map((tag: { name: string; slug: string }) => (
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

      {categories.length > 0 && (
        <section className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/60 p-10">
          <header className="space-y-2">
            <h2 className="text-3xl font-semibold text-white">Featured categories</h2>
            <p className="text-sm text-slate-400">
              Browse curated collections of stories organized by discipline.
            </p>
          </header>
          <div className="grid gap-6 md:grid-cols-3">
            {categories.map((category: FeaturedCategory) => (
              <article
                key={category.slug}
                className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_25px_50px_-20px_rgba(15,23,42,0.6)] transition hover:border-teal-400/30 hover:shadow-[0_35px_65px_-25px_rgba(20,184,166,0.5)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold text-white">
                    {category.name}
                  </h3>
                  <Link
                    href={`/category/${category.slug}`}
                    className="text-sm font-semibold text-teal-200 transition hover:text-white"
                  >
                    View all →
                  </Link>
                </div>
                <p className="text-sm text-slate-400">{category.description}</p>
                {category.posts.length > 0 ? (
                  <ul className="space-y-3 text-sm text-slate-300">
                    {category.posts.map((post) => (
                      <li key={post.slug}>
                        <Link
                          href={`/blog/${post.slug}`}
                          className="group inline-flex items-center gap-2 transition hover:text-teal-200"
                        >
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-semibold text-teal-200 transition group-hover:border-teal-300 group-hover:bg-teal-500/10 group-hover:text-teal-100">
                            {post.readingTime}
                          </span>
                          <span className="font-medium">{post.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">
                    No articles published yet. Check back soon!
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {followerHighlights.length > 0 && (
        <section className="space-y-6 rounded-3xl border border-white/10 bg-slate-900/60 p-10">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-semibold text-white">
                Community connections
              </h2>
              <p className="text-sm text-slate-400">
                Latest follow activity from the Bloge community.
              </p>
            </div>
            <div className="grid gap-3 text-sm text-slate-300 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-5 py-4 text-left">
                <p className="text-xs uppercase tracking-wide text-teal-300">
                  Total follows
                </p>
                <p className="mt-1 text-2xl font-semibold text-white">
                  {followerStats.totalConnections}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-5 py-4 text-left">
                <p className="text-xs uppercase tracking-wide text-teal-300">
                  Unique followers
                </p>
                <p className="mt-1 text-2xl font-semibold text-white">
                  {followerStats.uniqueFollowers}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-5 py-4 text-left">
                <p className="text-xs uppercase tracking-wide text-teal-300">
                  Creators followed
                </p>
                <p className="mt-1 text-2xl font-semibold text-white">
                  {followerStats.uniqueCreators}
                </p>
              </div>
            </div>
          </header>

          <div className="grid gap-4 md:grid-cols-2">
            {followerHighlights.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-200"
              >
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wide text-teal-300">
                    {formatFollowerDate(entry.createdAt)}
                  </p>
                  <h3 className="text-lg font-semibold text-white">
                    {formatUserLabel(
                      entry.follower.name,
                      entry.follower.email,
                    )}{" "}
                    now follows{" "}
                    {formatUserLabel(
                      entry.following.name,
                      entry.following.email,
                    )}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-slate-400">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                    Follower ID: {entry.follower.id}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
                    Creator ID: {entry.following.id}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {rest.length > 3 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-semibold text-white">More to explore</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {rest.slice(3).map((post: PostDetail) => (
              <PostCard
                key={post.slug}
                post={post}
                toggleLikeAction={togglePostLikeAction}
                likeContextPath="/"
              />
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

type FeaturedCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  posts: {
    id: string;
    slug: string;
    title: string;
    readingTime: number;
  }[];
};

async function fetchTopCategories(): Promise<FeaturedCategory[]> {
  try {
    const categories = await prisma.category.findMany({
    where: {
      blogs: {
        some: {
          is_published: true,
        },
      },
    },
    include: {
      blogs: {
        where: {
          is_published: true,
        },
        orderBy: {
          published_at: "desc",
        },
        take: 3,
        include: {
          user: { select: { name: true } },
          category: { select: { name: true } },
          blog_tags: {
            include: { tag: { select: { name: true, slug: true } } },
          },
        },
      },
    },
    orderBy: {
      blogs: {
        _count: "desc",
      },
    },
    take: 6,
  });

    return categories.map((category) => ({
      id: category.id.toString(),
      name: category.name,
      slug: category.slug,
      description:
        category.description ??
        "Get the latest stories hand-picked from this category.",
      posts: category.blogs.map((post) => ({
        id: post.id.toString(),
        slug: post.slug,
        title: post.title,
        readingTime: Math.max(1, Math.round(post.content.split(/\s+/).length / 200)),
      })),
    }));
  } catch (error) {
    // Return empty array if database query fails
    if (process.env.NODE_ENV === 'development') {
      console.error("Failed to fetch top categories", error);
    }
    return [];
  }
}

function formatUserLabel(name: string | null, email: string | null) {
  if (name && name.trim()) return name;
  if (email && email.trim()) return email;
  return "Unknown user";
}

function formatFollowerDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

