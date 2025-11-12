import { prisma } from "@/lib/prisma";

export type LikeSummary = {
  count: number;
  viewerHasLiked: boolean;
};

type LikeSummariesResult = {
  counts: Map<string, number>;
  viewerLikes: Set<string>;
};

async function hasUserLikedBlog(blogId: bigint, userId: bigint) {
  const existing = await prisma.like.findFirst({
    where: {
      user_id: userId,
      blog_id: blogId,
    },
    select: { id: true },
  });

  return Boolean(existing);
}

async function hasUserLikedComment(commentId: bigint, userId: bigint) {
  const existing = await prisma.like.findFirst({
    where: {
      user_id: userId,
      comment_id: commentId,
    },
    select: { id: true },
  });

  return Boolean(existing);
}

export async function getPostLikeSummary(
  blogId: string,
  viewerUserId: bigint | null,
): Promise<LikeSummary> {
  const id = BigInt(blogId);

  const count = await prisma.like.count({
    where: {
      blog_id: id,
    },
  });

  if (!viewerUserId) {
    return { count, viewerHasLiked: false };
  }

  const viewerHasLiked = await hasUserLikedBlog(id, viewerUserId);
  return { count, viewerHasLiked };
}

export async function togglePostLike(blogId: string, userId: bigint) {
  const id = BigInt(blogId);

  const existing = await prisma.like.findFirst({
    where: {
      user_id: userId,
      blog_id: id,
    },
    select: { id: true },
  });

  if (existing) {
    await prisma.like.delete({
      where: { id: existing.id },
    });
    return { liked: false };
  }

  await prisma.like.create({
    data: {
      blog_id: id,
      user_id: userId,
    },
  });

  return { liked: true };
}

export async function getCommentLikeSummaries(
  commentIds: string[],
  viewerUserId: bigint | null,
) {
  if (commentIds.length === 0) {
    return {
      counts: new Map<string, number>(),
      viewerLikes: new Set<string>(),
    };
  }

  const ids = commentIds.map((value) => BigInt(value));

  const likeGroups = await prisma.like.groupBy({
    by: ["comment_id"],
    where: {
      comment_id: {
        in: ids,
      },
    },
    _count: {
      comment_id: true,
    },
  });

  const counts = new Map<string, number>(
    likeGroups.map((group) => [
      group.comment_id?.toString() ?? "",
      group._count.comment_id,
    ]),
  );

  const viewerLikes = new Set<string>();

  if (viewerUserId) {
    const liked = await prisma.like.findMany({
      where: {
        user_id: viewerUserId,
        comment_id: {
          in: ids,
        },
      },
      select: {
        comment_id: true,
      },
    });

    liked.forEach((item) => {
      if (item.comment_id) {
        viewerLikes.add(item.comment_id.toString());
      }
    });
  }

  return { counts, viewerLikes };
}

export async function toggleCommentLike(commentId: string, userId: bigint) {
  const id = BigInt(commentId);

  const existing = await prisma.like.findFirst({
    where: {
      user_id: userId,
      comment_id: id,
    },
    select: { id: true },
  });

  if (existing) {
    await prisma.like.delete({
      where: { id: existing.id },
    });
    return { liked: false };
  }

  await prisma.like.create({
    data: {
      comment_id: id,
      user_id: userId,
    },
  });

  return { liked: true };
}

export async function getPostLikeSummaries(
  blogIds: string[],
  viewerUserId: bigint | null,
): Promise<LikeSummariesResult> {
  if (blogIds.length === 0) {
    return {
      counts: new Map(),
      viewerLikes: new Set(),
    };
  }

  const ids = blogIds.map((value) => BigInt(value));

  const likeGroups = await prisma.like.groupBy({
    by: ["blog_id"],
    where: {
      blog_id: {
        in: ids,
      },
    },
    _count: {
      blog_id: true,
    },
  });

  const counts = new Map<string, number>();
  likeGroups.forEach((group) => {
    if (group.blog_id) {
      counts.set(group.blog_id.toString(), group._count.blog_id);
    }
  });

  const viewerLikes = new Set<string>();

  if (viewerUserId) {
    const liked = await prisma.like.findMany({
      where: {
        user_id: viewerUserId,
        blog_id: {
          in: ids,
        },
      },
      select: {
        blog_id: true,
      },
    });

    liked.forEach((item) => {
      if (item.blog_id) {
        viewerLikes.add(item.blog_id.toString());
      }
    });
  }

  return { counts, viewerLikes };
}

