import { prisma } from "@/lib/prisma";
import { getPostLikeSummaries } from "@/lib/likes";

const postInclude = {
  user: { select: { name: true } },
  category: { select: { name: true } },
  blog_tags: {
    include: { tag: { select: { name: true, slug: true } } },
  },
} as const;

type PostWithRelations = {
  id: bigint;
  slug: string;
  title: string;
  content: string;
  thumbnail: string | null;
  published_at: Date | null;
  views: number;
  user: { name: string | null } | null;
  category: { name: string | null } | null;
  blog_tags: {
    tag: { name: string; slug: string };
  }[];
};

export type PostSummary = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: string | null;
  author: string;
  category: string | null;
  tags: { name: string; slug: string }[];
  readingTime: number;
  thumbnail: string | null;
  featured?: boolean;
  likeCount: number;
  viewerHasLiked: boolean;
};

export type PostDetail = PostSummary & {
  content: string;
  views: number;
};

function createExcerpt(content: string, length = 220) {
  // Strip HTML tags
  const text = content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ");
  // Decode common HTML entities
  const decoded = text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  // Normalize whitespace
  const plain = decoded.replace(/\s+/g, " ").trim();
  if (plain.length <= length) return plain;
  return `${plain.slice(0, length).trimEnd()}…`;
}

function estimateReadingTime(content: string) {
  const words = content.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function serializePost(post: PostWithRelations): PostDetail {
  return {
    id: post.id.toString(),
    slug: post.slug,
    title: post.title,
    excerpt: createExcerpt(post.content),
    content: post.content,
    thumbnail: post.thumbnail ?? null,
    publishedAt: post.published_at
      ? post.published_at.toISOString()
      : null,
    author: post.user?.name ?? "Anonymous",
    category: post.category?.name ?? null,
    tags: post.blog_tags.map((item) => item.tag),
    readingTime: estimateReadingTime(post.content),
    views: post.views,
    likeCount: 0,
    viewerHasLiked: false,
  };
}

type LikeOptions = {
  viewerUserId?: bigint | null;
};

function applyLikeSummaries<T extends PostDetail>(
  posts: T[],
  likeData: Awaited<ReturnType<typeof getPostLikeSummaries>>,
): T[] {
  return posts.map((post) => ({
    ...post,
    likeCount: likeData.counts.get(post.id) ?? 0,
    viewerHasLiked: likeData.viewerLikes.has(post.id),
  }));
}

export async function getPublishedPosts(
  limit?: number,
  options?: LikeOptions,
): Promise<PostDetail[]> {
  const posts = (await prisma.blog.findMany({
    where: { is_published: true },
    orderBy: {
      published_at: "desc",
    },
    include: postInclude,
    take: limit,
  })) as PostWithRelations[];

  const serialized = posts.map((post: PostWithRelations) => serializePost(post));
  const likeData = await getPostLikeSummaries(
    serialized.map((post) => post.id),
    options?.viewerUserId ?? null,
  );

  return applyLikeSummaries(serialized, likeData);
}

export async function getMostReadPosts(
  limit = 5,
  options?: LikeOptions,
): Promise<PostDetail[]> {
  const posts = (await prisma.blog.findMany({
    where: { is_published: true },
    orderBy: [
      {
        views: "desc",
      },
      {
        published_at: "desc",
      },
    ],
    include: postInclude,
    take: limit,
  })) as PostWithRelations[];

  const serialized = posts.map((post: PostWithRelations) => serializePost(post));
  const likeData = await getPostLikeSummaries(
    serialized.map((post) => post.id),
    options?.viewerUserId ?? null,
  );

  return applyLikeSummaries(serialized, likeData);
}

export async function getPostBySlug(slug: string): Promise<PostDetail | null> {
  const post = (await prisma.blog.findFirst({
    where: { slug, is_published: true },
    include: postInclude,
  })) as PostWithRelations | null;

  if (!post) {
    return null;
  }

  return serializePost(post);
}

export async function getPostById(id: string): Promise<PostDetail | null> {
  const post = (await prisma.blog.findFirst({
    where: { id: BigInt(id), is_published: true },
    include: postInclude,
  })) as PostWithRelations | null;

  if (!post) {
    return null;
  }

  return serializePost(post);
}

export async function getPostBySlugOrId(
  value: string,
): Promise<PostDetail | null> {
  const bySlug = await getPostBySlug(value);
  if (bySlug) {
    return bySlug;
  }

  if (!Number.isNaN(Number(value))) {
    return getPostById(value);
  }

  return null;
}

export async function getAllTags(): Promise<{ id: string; name: string; slug: string }[]> {
  try {
    const tags = await prisma.tag.findMany({
      orderBy: { name: "asc" },
    });
    return tags.map((tag: (typeof tags)[number]) => ({
      id: tag.id.toString(),
      name: tag.name,
      slug: tag.slug,
    }));
  } catch (error) {
    // During build, database may not be available
    // Return empty array to allow build to succeed
    if (process.env.NODE_ENV === 'development') {
      console.error("Failed to fetch tags", error);
    }
    return [];
  }
}

export async function getPostsByTag(
  slug: string,
  options?: LikeOptions,
): Promise<PostDetail[]> {
  const posts = (await prisma.blog.findMany({
    where: {
      is_published: true,
      blog_tags: {
        some: {
          tag: {
            slug,
          },
        },
      },
    },
    orderBy: {
      published_at: "desc",
    },
    include: postInclude,
  })) as PostWithRelations[];

  const serialized = posts.map((post: PostWithRelations) => serializePost(post));
  const likeData = await getPostLikeSummaries(
    serialized.map((post) => post.id),
    options?.viewerUserId ?? null,
  );

  return applyLikeSummaries(serialized, likeData);
}

export async function getPostsByCategorySlug(
  slug: string,
  options?: LikeOptions,
): Promise<PostDetail[]> {
  const posts = (await prisma.blog.findMany({
    where: {
      is_published: true,
      category: {
        slug,
      },
    },
    orderBy: {
      published_at: "desc",
    },
    include: postInclude,
  })) as PostWithRelations[];

  const serialized = posts.map((post: PostWithRelations) => serializePost(post));
  const likeData = await getPostLikeSummaries(
    serialized.map((post) => post.id),
    options?.viewerUserId ?? null,
  );

  return applyLikeSummaries(serialized, likeData);
}



