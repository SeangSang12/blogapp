import crypto from "node:crypto";

import { prisma } from "@/lib/prisma";

const COMMENT_COOKIE_NAME = "bloge_comment_ids";

export type CommentSummary = {
  id: string;
  blogId: string;
  content: string;
  isEdited: boolean;
  createdAt: string;
  author: {
    id: string;
    name: string;
    email: string;
  };
};

type NullableString = string | null | undefined;

function normalizeName(name: NullableString, email: string) {
  if (name && name.trim().length > 0) {
    return name.trim();
  }
  const fallback = email.split("@")[0];
  return fallback || "Guest";
}

function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

async function ensureUser(name: NullableString, email: string) {
  const normalizedEmail = email.trim().toLowerCase();

  const existing = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existing) {
    return existing;
  }

  const randomPassword = crypto.randomBytes(16).toString("hex");

  return prisma.user.create({
    data: {
      name: normalizeName(name, normalizedEmail),
      email: normalizedEmail,
      password: hashPassword(randomPassword),
    },
  });
}

export function parseCommentCookie(rawValue: string | undefined): string[] {
  if (!rawValue) return [];
  try {
    const parsed = JSON.parse(rawValue);
    if (Array.isArray(parsed)) {
      return parsed
        .map((value) => {
          if (typeof value === "string" && value.trim().length > 0) {
            return value.trim();
          }
          return null;
        })
        .filter((value): value is string => value !== null);
    }
  } catch (error) {
    console.error("Failed to parse comment cookie", error);
  }
  return [];
}

export function serializeCommentCookie(ids: string[]): string {
  const unique = Array.from(new Set(ids.map((value) => value.trim()))).filter(
    (value) => value.length > 0,
  );
  return JSON.stringify(unique);
}

export async function getCommentsForPost(
  slug: string,
): Promise<CommentSummary[]> {
  const comments = await prisma.comment.findMany({
    where: {
      blog: {
        slug,
      },
      parent_id: null,
    },
    orderBy: [{ created_at: "asc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return comments.map((comment) => ({
    id: comment.id.toString(),
    blogId: comment.blog_id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    createdAt: comment.created_at.toISOString(),
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name,
      email: comment.user.email,
    },
  }));
}

export async function createComment(input: {
  blogId: string;
  name: NullableString;
  email: string;
  content: string;
}) {
  const blogId = BigInt(input.blogId);
  const content = input.content.trim();
  if (!content) {
    throw new Error("Comment content is required");
  }

  const user = await ensureUser(input.name, input.email);

  return prisma.comment.create({
    data: {
      blog_id: blogId,
      user_id: user.id,
      content,
    },
  });
}

export async function getCommentsForPostId(
  blogId: string,
): Promise<CommentSummary[]> {
  const comments = await prisma.comment.findMany({
    where: {
      blog_id: BigInt(blogId),
      parent_id: null,
    },
    orderBy: [{ created_at: "asc" }],
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return comments.map((comment) => ({
    id: comment.id.toString(),
    blogId: comment.blog_id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    createdAt: comment.created_at.toISOString(),
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name,
      email: comment.user.email,
    },
  }));
}

export async function getCommentById(
  commentId: string,
): Promise<CommentSummary | null> {
  let id: bigint;
  try {
    id = BigInt(commentId);
  } catch {
    throw new Error("Invalid comment id");
  }

  const comment = await prisma.comment.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!comment) {
    return null;
  }

  return {
    id: comment.id.toString(),
    blogId: comment.blog_id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    createdAt: comment.created_at.toISOString(),
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name,
      email: comment.user.email,
    },
  };
}

export async function updateComment(input: {
  id: string;
  content: string;
}) {
  const id = BigInt(input.id);
  const content = input.content.trim();
  if (!content) {
    throw new Error("Comment content is required");
  }

  return prisma.comment.update({
    where: { id },
    data: {
      content,
      is_edited: true,
    },
  });
}

export async function deleteComment(id: string) {
  const commentId = BigInt(id);

  await prisma.comment.deleteMany({
    where: { parent_id: commentId },
  });

  return prisma.comment.delete({
    where: { id: commentId },
  });
}

export { COMMENT_COOKIE_NAME };

