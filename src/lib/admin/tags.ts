import { prisma } from "@/lib/prisma";

type NullableString = string | null | undefined;

export type TagSummary = {
  id: string;
  name: string;
  slug: string;
  blogCount: number;
};

export type TagOption = {
  id: string;
  name: string;
  slug: string;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeSlug(name: string, slug?: NullableString) {
  if (slug && slug.trim()) {
    return slugify(slug);
  }
  return slugify(name);
}

export async function getTagsSummary(): Promise<TagSummary[]> {
  const tags = await prisma.tag.findMany({
    orderBy: [{ name: "asc" }],
    include: {
      _count: {
        select: { blog_tags: true },
      },
    },
  });

  return tags.map((tag) => ({
    id: tag.id.toString(),
    name: tag.name,
    slug: tag.slug,
    blogCount: tag._count.blog_tags,
  }));
}

export async function getTagOptions(): Promise<TagOption[]> {
  const tags = await prisma.tag.findMany({
    orderBy: [{ name: "asc" }],
  });

  return tags.map((tag) => ({
    id: tag.id.toString(),
    name: tag.name,
    slug: tag.slug,
  }));
}

export async function createTag(input: { name: string; slug?: NullableString }) {
  const name = input.name.trim();
  if (!name) {
    throw new Error("Tag name is required");
  }

  const slug = normalizeSlug(name, input.slug);

  return prisma.tag.create({
    data: {
      name,
      slug,
    },
  });
}

export async function updateTag(input: {
  id: string;
  name: string;
  slug?: NullableString;
}) {
  const id = BigInt(input.id);
  const name = input.name.trim();
  if (!name) {
    throw new Error("Tag name is required");
  }

  const slug = normalizeSlug(name, input.slug);

  return prisma.tag.update({
    where: { id },
    data: {
      name,
      slug,
    },
  });
}

export async function deleteTag(id: string) {
  return prisma.tag.delete({
    where: { id: BigInt(id) },
  });
}

