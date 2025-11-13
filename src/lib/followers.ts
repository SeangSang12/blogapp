import { prisma } from "@/lib/prisma";

export type PublicFollowerSummary = {
  id: string;
  follower: {
    id: string;
    name: string | null;
    email: string | null;
  };
  following: {
    id: string;
    name: string | null;
    email: string | null;
  };
  createdAt: string;
};

export type FollowerStats = {
  totalConnections: number;
  uniqueFollowers: number;
  uniqueCreators: number;
};

export async function getFollowerStats(): Promise<FollowerStats> {
  const [totalConnections, followerGroups, followingGroups] = await Promise.all([
    prisma.follower.count(),
    prisma.follower.groupBy({
      by: ["follower_id"],
      _count: true,
    }),
    prisma.follower.groupBy({
      by: ["following_id"],
      _count: true,
    }),
  ]);

  return {
    totalConnections,
    uniqueFollowers: followerGroups.length,
    uniqueCreators: followingGroups.length,
  };
}

export async function getRecentFollowerHighlights(
  limit = 6,
): Promise<PublicFollowerSummary[]> {
  const followers = await prisma.follower.findMany({
    orderBy: [{ created_at: "desc" }],
    take: limit,
    include: {
      follower: {
        select: { id: true, name: true, email: true },
      },
      following: {
        select: { id: true, name: true, email: true },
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


