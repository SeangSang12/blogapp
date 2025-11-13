import { prisma } from "@/lib/prisma";

export type FollowerSummary = {
  id: string;
  followerId: string;
  followerName: string | null;
  followerEmail: string | null;
  followingId: string;
  followingName: string | null;
  followingEmail: string | null;
  createdAt: string;
};

export async function getFollowersSummary(): Promise<FollowerSummary[]> {
  const followers = await prisma.follower.findMany({
    orderBy: [{ created_at: "desc" }],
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
    followerId: entry.follower_id.toString(),
    followerName: entry.follower?.name ?? null,
    followerEmail: entry.follower?.email ?? null,
    followingId: entry.following_id.toString(),
    followingName: entry.following?.name ?? null,
    followingEmail: entry.following?.email ?? null,
    createdAt: entry.created_at.toISOString(),
  }));
}

export async function createFollower(input: {
  followerId: string;
  followingId: string;
}) {
  const followerId = BigInt(input.followerId);
  const followingId = BigInt(input.followingId);

  if (followerId === followingId) {
    throw new Error("Users cannot follow themselves.");
  }

  return prisma.follower.create({
    data: {
      follower_id: followerId,
      following_id: followingId,
    },
  });
}

export async function deleteFollower(id: string) {
  return prisma.follower.delete({
    where: { id: BigInt(id) },
  });
}


