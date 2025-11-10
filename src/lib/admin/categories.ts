import { prisma } from "@/lib/prisma";

export type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  blogCount: number;
  lastUpdated: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function getCategoriesSummary(): Promise<CategorySummary[]> {
  const categories = await prisma.category.findMany({
    orderBy: [{ updated_at: "desc" }],
    include: {
      _count: {
        select: { blogs: true },
      },
    },
  });

  return categories.map((category) => ({
    id: category.id.toString(),
    name: category.name,
    slug: category.slug,
    description: category.description,
    blogCount: category._count.blogs,
    lastUpdated: category.updated_at.toISOString(),
  }));
}

export async function createCategory(input: {
  name: string;
  slug?: string | null;
  description?: string | null;
}) {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Category name is required");
  }

  const slugBase =
    typeof input.slug === "string" && input.slug.trim()
      ? input.slug.trim()
      : slugify(name);

  return prisma.category.create({
    data: {
      name,
      slug: slugify(slugBase),
      description: input.description?.trim() || null,
    },
  });
}

export async function updateCategory(input: {
  id: string;
  name: string;
  slug?: string | null;
  description?: string | null;
}) {
  const id = BigInt(input.id);
  const name = input.name.trim();
  if (!name) {
    throw new Error("Category name is required");
  }

  const slugBase =
    typeof input.slug === "string" && input.slug.trim()
      ? input.slug.trim()
      : slugify(name);

  return prisma.category.update({
    where: { id },
    data: {
      name,
      slug: slugify(slugBase),
      description: input.description?.trim() || null,
    },
  });
}

export async function deleteCategory(id: string) {
  return prisma.category.delete({
    where: { id: BigInt(id) },
  });
}

