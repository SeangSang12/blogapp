import { prisma } from "@/lib/prisma";

export type AdminOverview = {
  totalUsers: number;
  totalBlogs: number;
  publishedBlogs: number;
  totalCategories: number;
  totalComments: number;
  totalLikes: number;
  totalFollowers: number;
};

export type CommentSummary = {
  id: string;
  content: string;
  isEdited: boolean;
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
  } | null;
  parentId: string | null;
};

export type FollowerSummary = {
  id: string;
  follower: {
    id: string;
    name: string | null;
    email: string;
  };
  following: {
    id: string;
    name: string | null;
    email: string;
  };
  createdAt: string;
};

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

export async function getAdminOverview(): Promise<AdminOverview> {
  const [
    totalUsers,
    totalBlogs,
    publishedBlogs,
    totalCategories,
    totalComments,
    totalLikes,
    totalFollowers,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.blog.count(),
    prisma.blog.count({ where: { is_published: true } }),
    prisma.category.count(),
    prisma.comment.count(),
    prisma.like.count(),
    prisma.follower.count(),
  ]);

  return {
    totalUsers,
    totalBlogs,
    publishedBlogs,
    totalCategories,
    totalComments,
    totalLikes,
    totalFollowers,
  };
}

export async function getRecentComments(
  limit = 25,
): Promise<CommentSummary[]> {
  const comments = await prisma.comment.findMany({
    orderBy: [{ created_at: "desc" }],
    take: limit,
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
    },
  });

  return comments.map((comment) => ({
    id: comment.id.toString(),
    content: comment.content,
    isEdited: comment.is_edited,
    createdAt: comment.created_at.toISOString(),
    updatedAt: comment.updated_at.toISOString(),
    author: {
      id: comment.user.id.toString(),
      name: comment.user.name,
      email: comment.user.email,
    },
    blog: comment.blog
      ? {
          id: comment.blog.id.toString(),
          title: comment.blog.title,
          slug: comment.blog.slug,
        }
      : null,
    parentId: comment.parent_id ? comment.parent_id.toString() : null,
  }));
}

export async function getRecentFollowers(
  limit = 25,
): Promise<FollowerSummary[]> {
  const followers = await prisma.follower.findMany({
    orderBy: [{ created_at: "desc" }],
    take: limit,
    include: {
      follower: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      following: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return followers.map((entry) => ({
    id: entry.id.toString(),
    follower: {
      id: entry.follower.id.toString(),
      name: entry.follower.name,
      email: entry.follower.email,
    },
    following: {
      id: entry.following.id.toString(),
      name: entry.following.name,
      email: entry.following.email,
    },
    createdAt: entry.created_at.toISOString(),
  }));
}

export async function getRecentLikes(limit = 25): Promise<LikeSummary[]> {
  const likes = await prisma.like.findMany({
    orderBy: [{ created_at: "desc" }],
    take: limit,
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
          content: like.comment.content,
        }
      : null,
  }));
}

