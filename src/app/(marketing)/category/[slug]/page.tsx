import { notFound } from "next/navigation";

import { PostCard } from "@/components/marketing/PostCard";
import { getAllCategories, getCategoryBySlug } from "@/lib/categories";
import { getPostsByCategorySlug } from "@/lib/posts";

export const revalidate = 60;

export async function generateStaticParams() {
  const categories = await getAllCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  const [category, posts] = await Promise.all([
    getCategoryBySlug(slug),
    getPostsByCategorySlug(slug),
  ]);

  if (!category) {
    notFound();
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
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}



