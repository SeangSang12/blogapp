import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteHeader } from "@/components/marketing/SiteHeader";
import { getAllTags } from "@/lib/posts";
import { getAllCategories } from "@/lib/categories";

type PublicLayoutProps = {
  children: React.ReactNode;
};

export const dynamic = 'force-dynamic';

export default async function PublicLayout({ children }: PublicLayoutProps) {
  // Fetch tags and categories server-side for always-on navigation
  let tags: { name: string; slug: string }[] = [];
  let categories: { name: string; slug: string }[] = [];

  try {
    const [tagsData, categoriesData] = await Promise.all([
      getAllTags(),
      getAllCategories(),
    ]);
    tags = tagsData;
    categories = categoriesData.map((cat) => ({
      name: cat.name,
      slug: cat.slug,
    }));
  } catch (error) {
    // Silently fail during build - database may not be available
    // Navigation will work at runtime once database is set up
    if (process.env.NODE_ENV === 'development') {
      console.error("Failed to load navigation data", error);
    }
    // Continue with empty arrays if fetch fails - tags will still show as empty
  }

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.25),transparent_55%)]" />
      <SiteHeader tags={tags} categories={categories} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12">{children}</main>
      <SiteFooter />
    </div>
  );
}

