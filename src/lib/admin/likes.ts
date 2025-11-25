import { prisma } from "@/lib/prisma";

export type LikeSummary = {
  id: string;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
  blog: {
    id: string;
    title: string;
    slug: string;
  } | null;
  comment: {
    id: string;
    content: string;
  } | null;
};

export type UserOption = {
  id: string;
  name: string;
  email: string;
};

export type BlogOption = {
  id: string;
  title: string;
  slug: string;
};

export type CommentOption = {
  id: string;
  content: string;
};

type NullableString = string | null | undefined;

function toNullableBigInt(value: NullableString) {
  if (!value) return null;
  return BigInt(value);
}

export async function getUserOptions(): Promise<UserOption[]> {
  const users = await prisma.user.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return users.map((user) => ({
    id: user.id.toString(),
    name: user.name ?? user.email,
    email: user.email,
  }));
}

export async function getBlogOptions(): Promise<BlogOption[]> {
  const blogs = await prisma.blog.findMany({
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      slug: true,
    },
  });

  return blogs.map((blog) => ({
    id: blog.id.toString(),
    title: blog.title,
    slug: blog.slug,
  }));
}

export async function getCommentOptions(): Promise<CommentOption[]> {
  const comments = await prisma.comment.findMany({
    orderBy: { created_at: "desc" },
    select: {
      id: true,
      content: true,
    },
    take: 100,
  });

  return comments.map((comment) => ({
    id: comment.id.toString(),
    content:
      comment.content.length > 100
        ? `${comment.content.slice(0, 100).trimEnd()}…`
        : comment.content,
  }));
}

export async function getLikesSummary(): Promise<LikeSummary[]> {
  const likes = await prisma.like.findMany({
    orderBy: [{ created_at: "desc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      blog: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
      comment: {
        select: {
          id: true,
          content: true,
        },
      },
    },
  });

  return likes.map((like) => ({
    id: like.id.toString(),
    createdAt: like.created_at.toISOString(),
    user: {
      id: like.user.id.toString(),
      name: like.user.name,
      email: like.user.email,
    },
    blog: like.blog
      ? {
          id: like.blog.id.toString(),
          title: like.blog.title,
          slug: like.blog.slug,
        }
      : null,
    comment: like.comment
      ? {
          id: like.comment.id.toString(),
          content:
            like.comment.content.length > 100
              ? `${like.comment.content.slice(0, 100).trimEnd()}…`
              : like.comment.content,
        }
      : null,
  }));
}

export async function createLike(input: {
  userId: string;
  blogId?: NullableString;
  commentId?: NullableString;
}) {
  if (!input.blogId && !input.commentId) {
    throw new Error("Either blogId or commentId is required");
  }

  if (input.blogId && input.commentId) {
    throw new Error("Cannot like both blog and comment at the same time");
  }

  const userId = BigInt(input.userId);
  const blogId = toNullableBigInt(input.blogId);
  const commentId = toNullableBigInt(input.commentId);

  return prisma.like.create({
    data: {
      user_id: userId,
      blog_id: blogId,
      comment_id: commentId,
    },
  });
}

export async function deleteLike(id: string) {
  return prisma.like.delete({
    where: { id: BigInt(id) },
  });
}

