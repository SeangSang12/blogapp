import { prisma } from "@/lib/prisma";

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

export type PublicCategoryWithCounts = PublicCategory & {
  postCount: number;
};

export async function getAllCategories(): Promise<PublicCategoryWithCounts[]> {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      blogs: {
        where: { is_published: true },
        select: { id: true },
      },
    },
  });

  return categories.map((category) => ({
    id: category.id.toString(),
    name: category.name,
    slug: category.slug,
    description: category.description,
    postCount: category.blogs.length,
  }));
}

export async function getCategoryBySlug(
  slug: string,
): Promise<PublicCategory | null> {
  const category = await prisma.category.findUnique({
    where: { slug },
  });

  if (!category) {
    return null;
  }

  return {
    id: category.id.toString(),
    name: category.name,
    slug: category.slug,
    description: category.description,
  };
}


