import crypto from "node:crypto";

import { prisma } from "@/lib/prisma";
import { getCommentLikeSummaries } from "@/lib/likes";

type RawComment = Awaited<
  ReturnType<typeof prisma.comment.findMany>
>[number] & {
  user: {
    id: bigint;
    name: string | null;
    email: string;
  };
};

function mapCommentSummary(
  comment: RawComment,
  likeCounts: Map<string, number>,
  viewerLikes: Set<string>,
  children: CommentSummary[],
): CommentSummary {
  const id = comment.id.toString();
  return {
    id,
    blogId: comment.blog_id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    createdAt: comment.created_at.toISOString(),
    likeCount: likeCounts.get(id) ?? 0,
    viewerHasLiked: viewerLikes.has(id),
    parentId: comment.parent_id ? comment.parent_id.toString() : null,
    replies: children,
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name ?? "Guest",
      email: comment.user.email,
    },
  };
}

async function buildCommentTree(
  comments: RawComment[],
  viewerUserId: bigint | null,
): Promise<CommentSummary[]> {
  if (comments.length === 0) {
    return [];
  }

  const likeTargets = comments.map((comment) => comment.id.toString());
  const { counts: likeCounts, viewerLikes } = await getCommentLikeSummaries(
    likeTargets,
    viewerUserId,
  );

  const byParent = new Map<string, RawComment[]>();
  for (const comment of comments) {
    const key = comment.parent_id ? comment.parent_id.toString() : "root";
    const list = byParent.get(key);
    if (list) {
      list.push(comment);
    } else {
      byParent.set(key, [comment]);
    }
  }

  const buildChildren = (parentKey: string): CommentSummary[] => {
    const items = byParent.get(parentKey);
    if (!items) return [];
    return items.map((comment) =>
      mapCommentSummary(
        comment,
        likeCounts,
        viewerLikes,
        buildChildren(comment.id.toString()),
      ),
    );
  };

  return buildChildren("root");
}

const COMMENT_COOKIE_NAME = "bloge_comment_ids";

export type CommentSummary = {
  id: string;
  blogId: string;
  content: string;
  isEdited: boolean;
  createdAt: string;
  likeCount: number;
  viewerHasLiked: boolean;
  parentId: string | null;
  replies: CommentSummary[];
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
  viewerUserId?: bigint | null,
): Promise<CommentSummary[]> {
  const rawComments = await prisma.comment.findMany({
    where: {
      blog: {
        slug,
      },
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

  return buildCommentTree(rawComments, viewerUserId ?? null);
}

export async function createComment(input: {
  blogId: string;
  name: NullableString;
  email: string;
  content: string;
  parentId?: string | null;
}) {
  const blogId = BigInt(input.blogId);
  const content = input.content.trim();
  if (!content) {
    throw new Error("Comment content is required");
  }

  const user = await ensureUser(input.name, input.email);
  const parentId = input.parentId ? BigInt(input.parentId) : undefined;

  return prisma.comment.create({
    data: {
      blog_id: blogId,
      user_id: user.id,
      content,
      parent_id: parentId,
    },
  });
}

export async function getCommentsForPostId(
  blogId: string,
  viewerUserId?: bigint | null,
): Promise<CommentSummary[]> {
  const rawComments = await prisma.comment.findMany({
    where: {
      blog_id: BigInt(blogId),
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

  return buildCommentTree(rawComments, viewerUserId ?? null);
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

  const likeCount = await prisma.like.count({
    where: {
      comment_id: comment.id,
    },
  });

  return {
    id: comment.id.toString(),
    blogId: comment.blog_id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    createdAt: comment.created_at.toISOString(),
    likeCount,
    viewerHasLiked: false,
    parentId: comment.parent_id ? comment.parent_id.toString() : null,
    replies: [],
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name ?? "Guest",
      email: comment.user.email,
    },
  };
}

export async function updateComment(input: {
  id: string;
  content: string;
  userId?: string;
  userRole?: string | null;
}) {
  const id = BigInt(input.id);
  const content = input.content.trim();
  if (!content) {
    throw new Error("Comment content is required");
  }

  // Get comment to check ownership
  const comment = await prisma.comment.findUnique({
    where: { id },
    select: {
      user_id: true,
    },
  });

  if (!comment) {
    throw new Error("Comment not found");
  }

  // Check permissions if userId is provided
  if (input.userId) {
    const commentOwnerId = comment.user_id.toString();
    const userRole = input.userRole?.toLowerCase().trim();

    // Allow if user is admin or super admin
    const isAdmin = userRole === "admin" || userRole === "super admin" || userRole === "superadmin";

    // Allow if user owns the comment
    const isOwner = commentOwnerId === input.userId;

    if (!isAdmin && !isOwner) {
      throw new Error("You can only edit your own comments.");
    }
  }

  return prisma.comment.update({
    where: { id },
    data: {
      content,
      is_edited: true,
    },
  });
}

export async function deleteComment(
  id: string,
  userId?: string,
  userRole?: string | null,
) {
  const commentId = BigInt(id);

  // Get comment to check ownership
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: {
      user_id: true,
    },
  });

  if (!comment) {
    throw new Error("Comment not found");
  }

  // Check permissions if userId is provided
  if (userId) {
    const commentOwnerId = comment.user_id.toString();
    const normalizedRole = userRole?.toLowerCase().trim();

    // Allow if user is admin or super admin
    const isAdmin = normalizedRole === "admin" || normalizedRole === "super admin" || normalizedRole === "superadmin";

    // Allow if user owns the comment
    const isOwner = commentOwnerId === userId;

    if (!isAdmin && !isOwner) {
      throw new Error("You can only delete your own comments.");
    }
  }

  const idsToDelete: bigint[] = [commentId];
  let index = 0;

  while (index < idsToDelete.length) {
    const currentId = idsToDelete[index++];
    const children = await prisma.comment.findMany({
      where: { parent_id: currentId },
      select: { id: true },
    });
    for (const child of children) {
      idsToDelete.push(child.id);
    }
  }

  await prisma.like.deleteMany({
    where: {
      comment_id: {
        in: idsToDelete,
      },
    },
  });

  await prisma.comment.deleteMany({
    where: {
      id: {
        in: idsToDelete,
      },
    },
  });
}

export { COMMENT_COOKIE_NAME };

