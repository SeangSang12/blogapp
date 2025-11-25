import { prisma } from "@/lib/prisma";

type NullableString = string | null | undefined;

export type AuthorOption = {
  id: string;
  name: string;
  email: string;
};

export type PostAdminSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string | null;
  isPublished: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  categoryId: string | null;
  categoryName: string | null;
  authorId: string;
  authorName: string | null;
  tags: {
    id: string;
    name: string;
    slug: string;
  }[];
  tagIds: string[];
};

const MAX_TITLE_LENGTH = 255;
const MAX_SLUG_LENGTH = 255;
const MAX_THUMBNAIL_LENGTH = 8192;

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function truncate(value: string, max: number) {
  return value.length > max ? value.slice(0, max) : value;
}

function toNullableBigInt(value: NullableString) {
  if (!value) return null;
  return BigInt(value);
}

function normalizeSlug(title: string, slug?: NullableString) {
  const source = slug && slug.trim() ? slug : title;
  return truncate(slugify(source), MAX_SLUG_LENGTH);
}

export async function getAuthorOptions(): Promise<AuthorOption[]> {
  const authors = await prisma.user.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return authors.map((author) => ({
    id: author.id.toString(),
    name: author.name ?? author.email,
    email: author.email,
  }));
}

export async function getAdminPosts(): Promise<PostAdminSummary[]> {
  const posts = await prisma.blog.findMany({
    orderBy: [{ updated_at: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      blog_tags: {
        include: {
          tag: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      },
    },
  });

  // Helper function to strip HTML and create clean excerpt
  const createExcerpt = (html: string, maxLength: number = 200): string => {
    // Strip HTML tags
    const text = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
    // Decode common HTML entities
    const decoded = text
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    // Trim and limit length
    const cleaned = decoded.trim();
    if (cleaned.length <= maxLength) {
      return cleaned;
    }
    return `${cleaned.slice(0, maxLength).trimEnd()}…`;
  };

  return posts.map((post) => ({
    id: post.id.toString(),
    title: post.title,
    slug: post.slug,
    excerpt: createExcerpt(post.content),
    content: post.content,
    thumbnail: post.thumbnail,
    isPublished: post.is_published,
    publishedAt: post.published_at ? post.published_at.toISOString() : null,
    createdAt: post.created_at.toISOString(),
    updatedAt: post.updated_at.toISOString(),
    categoryId: post.category_id ? post.category_id.toString() : null,
    categoryName: post.category?.name ?? null,
    authorId: post.user_id.toString(),
    authorName: post.user?.name ?? post.user?.email ?? null,
    tags: post.blog_tags
      .filter((entry) => entry.tag)
      .map((entry) => ({
        id: entry.tag.id.toString(),
        name: entry.tag.name,
        slug: entry.tag.slug,
      })),
    tagIds: post.blog_tags
      .filter((entry) => entry.tag_id !== null)
      .map((entry) => entry.tag_id.toString()),
  }));
}

export async function createPost(input: {
  title: string;
  slug?: NullableString;
  content: string;
  thumbnail?: NullableString;
  categoryId?: NullableString;
  authorId: string;
  isPublished: boolean;
  publishedAt?: Date | null;
  tagIds?: string[];
}) {
  const title = input.title.trim();
  if (!title) {
    throw new Error("Title is required");
  }
  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error(`Title must be ${MAX_TITLE_LENGTH} characters or less`);
  }

  if (!input.authorId) {
    throw new Error("Author is required");
  }

  const content = input.content.trim();
  if (!content) {
    throw new Error("Content is required");
  }

  const slug = normalizeSlug(title, input.slug);
  const authorId = BigInt(input.authorId);
  const categoryId = toNullableBigInt(input.categoryId);
  const publishedAt =
    input.isPublished && (input.publishedAt ?? null) === null
      ? new Date()
      : input.publishedAt ?? null;
  const thumbnail = (() => {
    const value = input.thumbnail?.trim();
    if (!value) return null;
    if (value.length > MAX_THUMBNAIL_LENGTH) {
      throw new Error(
        `Thumbnail URL must be ${MAX_THUMBNAIL_LENGTH} characters or less`,
      );
    }
    return value;
  })();
  const tagIds = (input.tagIds ?? []).map((id) => BigInt(id));

  return prisma.$transaction(async (tx) => {
    const blog = await tx.blog.create({
      data: {
        title,
        slug,
        content,
        thumbnail,
        user_id: authorId,
        category_id: categoryId,
        is_published: input.isPublished,
        published_at: input.isPublished ? publishedAt ?? new Date() : null,
        views: 0,
      },
    });

    if (tagIds.length > 0) {
      await tx.blogTag.createMany({
        data: tagIds.map((tagId) => ({
          blog_id: blog.id,
          tag_id: tagId,
        })),
        skipDuplicates: true,
      });
    }

    return blog;
  });
}

export async function updatePost(input: {
  id: string;
  title: string;
  slug?: NullableString;
  content: string;
  thumbnail?: NullableString;
  categoryId?: NullableString;
  authorId: string;
  isPublished: boolean;
  publishedAt?: Date | null;
  tagIds?: string[];
}) {
  const id = BigInt(input.id);
  const title = input.title.trim();
  if (!title) {
    throw new Error("Title is required");
  }
  if (title.length > MAX_TITLE_LENGTH) {
    throw new Error(`Title must be ${MAX_TITLE_LENGTH} characters or less`);
  }

  if (!input.authorId) {
    throw new Error("Author is required");
  }

  const content = input.content.trim();
  if (!content) {
    throw new Error("Content is required");
  }

  const slug = normalizeSlug(title, input.slug);
  const authorId = BigInt(input.authorId);
  const categoryId = toNullableBigInt(input.categoryId);
  const publishedAt = input.isPublished
    ? input.publishedAt ?? new Date()
    : null;
  const thumbnail = (() => {
    const value = input.thumbnail?.trim();
    if (!value) return null;
    if (value.length > MAX_THUMBNAIL_LENGTH) {
      throw new Error(
        `Thumbnail URL must be ${MAX_THUMBNAIL_LENGTH} characters or less`,
      );
    }
    return value;
  })();
  const tagIds =
    input.tagIds !== undefined
      ? input.tagIds.map((tagId) => BigInt(tagId))
      : undefined;

  return prisma.$transaction(async (tx) => {
    const blog = await tx.blog.update({
      where: { id },
      data: {
        title,
        slug,
        content,
        thumbnail,
        user_id: authorId,
        category_id: categoryId,
        is_published: input.isPublished,
        published_at: publishedAt,
      },
    });

    if (tagIds !== undefined) {
      await tx.blogTag.deleteMany({
        where: { blog_id: blog.id },
      });

      if (tagIds.length > 0) {
        await tx.blogTag.createMany({
          data: tagIds.map((tagId) => ({
            blog_id: blog.id,
            tag_id: tagId,
          })),
          skipDuplicates: true,
        });
      }
    }

    return blog;
  });
}

export async function deletePost(id: string) {
  return prisma.blog.delete({
    where: { id: BigInt(id) },
  });
}

