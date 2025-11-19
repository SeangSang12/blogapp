import { notFound } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { PostCard } from "@/components/marketing/PostCard";
import { getAllCategories, getCategoryBySlug } from "@/lib/categories";
import { getPostsByCategorySlug } from "@/lib/posts";
import { togglePostLike } from "@/lib/likes";
import {
  ensureMarketingVisitor,
  MARKETING_VISITOR_COOKIE,
  parseMarketingVisitorId,
} from "@/lib/marketing-visitor";

export const dynamic = 'force-dynamic';
export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const categories = await getAllCategories();
    return categories.map((category) => ({ slug: category.slug }));
  } catch (error) {
    // During build/deployment, database may not be available
    // Return empty array to allow build to continue
    // Pages will be generated on-demand at runtime
    if (process.env.NODE_ENV === 'development') {
      console.warn('Could not generate static params for categories during build:', error);
    }
    return [];
  }
}

export default async function CategoryPage({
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

  const [category, posts] = await Promise.all([
    getCategoryBySlug(slug),
    getPostsByCategorySlug(slug, { viewerUserId: visitorUserId ?? null }),
  ]);

  if (!category) {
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

    revalidatePath(`/category/${slug}`);
    revalidatePath("/blog");
    if (typeof postSlug === "string" && postSlug.trim()) {
      revalidatePath(`/blog/${postSlug}`);
    }
  }

  return (
    <div className="space-y-10">
      <header className="space-y-3">
        <p className="text-xs uppercase tracking-[0.3em] text-teal-300">
          Category
        </p>
        <h1 className="text-4xl font-semibold text-white">{category.name}</h1>
        <p className="text-sm text-slate-400">
          {category.description
            ? category.description
            : `Published stories filed under ${category.name}.`}
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="rounded-3xl border border-white/10 bg-slate-900/50 p-8 text-sm text-slate-400">
          We haven&apos;t published content for this category yet. Check back
          soon!
        </p>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              toggleLikeAction={togglePostLikeAction}
              likeContextPath={`/category/${slug}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}



