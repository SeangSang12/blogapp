import { prisma } from "@/lib/prisma";

export type CommentSummary = {
  id: string;
  content: string;
  isEdited: boolean;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    name: string | null;
    email: string;
  };
  blog: {
    id: string;
    title: string;
    slug: string;
  };
  replyCount: number;
  likeCount: number;
};

export type BlogOption = {
  id: string;
  title: string;
  slug: string;
};

export type UserOption = {
  id: string;
  name: string;
  email: string;
};

type NullableString = string | null | undefined;

function toNullableBigInt(value: NullableString) {
  if (!value) return null;
  return BigInt(value);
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

export async function getCommentsSummary(): Promise<CommentSummary[]> {
  const comments = await prisma.comment.findMany({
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
      _count: {
        select: {
          replies: true,
          likes: true,
        },
      },
    },
  });

  return comments.map((comment) => ({
    id: comment.id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    parentId: comment.parent_id ? comment.parent_id.toString() : null,
    createdAt: comment.created_at.toISOString(),
    updatedAt: comment.updated_at.toISOString(),
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name,
      email: comment.user.email,
    },
    blog: {
      id: comment.blog.id.toString(),
      title: comment.blog.title,
      slug: comment.blog.slug,
    },
    replyCount: comment._count.replies,
    likeCount: comment._count.likes,
  }));
}

export async function createComment(input: {
  blogId: string;
  userId: string;
  content: string;
  parentId?: NullableString;
}) {
  const content = input.content.trim();
  if (!content) {
    throw new Error("Comment content is required");
  }

  const blogId = BigInt(input.blogId);
  const userId = BigInt(input.userId);
  const parentId = toNullableBigInt(input.parentId);

  return prisma.comment.create({
    data: {
      blog_id: blogId,
      user_id: userId,
      content,
      parent_id: parentId,
    },
  });
}

export async function updateComment(input: {
  id: string;
  content?: NullableString;
  parentId?: NullableString;
}) {
  const id = BigInt(input.id);

  const data: {
    content?: string;
    parent_id?: bigint | null;
    is_edited?: boolean;
  } = {};

  if (typeof input.content === "string") {
    const content = input.content.trim();
    if (!content) {
      throw new Error("Comment content is required");
    }
    data.content = content;
    data.is_edited = true;
  }

  if (input.parentId !== undefined) {
    data.parent_id = toNullableBigInt(input.parentId);
  }

  if (Object.keys(data).length === 0) {
    return prisma.comment.findUnique({ where: { id } });
  }

  return prisma.comment.update({
    where: { id },
    data,
  });
}

export async function deleteComment(id: string) {
  return prisma.comment.delete({
    where: { id: BigInt(id) },
  });
}

