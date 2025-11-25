import { prisma } from "@/lib/prisma";

export type UserSessionSummary = {
  id: string;
  userId: string;
  userName: string | null;
  userEmail: string | null;
  expiresAt: string;
  createdAt: string;
  revokedAt: string | null;
  isActive: boolean;
};

export type UserOption = {
  id: string;
  name: string;
  email: string;
};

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

export async function getUserSessionsSummary(): Promise<UserSessionSummary[]> {
  const sessions = await prisma.userSession.findMany({
    orderBy: [{ created_at: "desc" }],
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

  const now = new Date();

  return sessions.map((session) => ({
    id: session.id,
    userId: session.user_id.toString(),
    userName: session.user?.name ?? null,
    userEmail: session.user?.email ?? null,
    expiresAt: session.expires_at.toISOString(),
    createdAt: session.created_at.toISOString(),
    revokedAt: session.revoked_at ? session.revoked_at.toISOString() : null,
    isActive:
      !session.revoked_at && new Date(session.expires_at).getTime() > now.getTime(),
  }));
}

export async function createUserSession(input: {
  userId: string;
  expiresAt: Date;
}) {
  if (!input.userId) {
    throw new Error("User is required");
  }

  const userId = BigInt(input.userId);

  return prisma.userSession.create({
    data: {
      user_id: userId,
      expires_at: input.expiresAt,
    },
  });
}

export async function updateUserSession(input: {
  id: string;
  expiresAt?: Date;
  revokedAt?: Date | null;
}) {
  const id = input.id;

  const data: {
    expires_at?: Date;
    revoked_at?: Date | null;
  } = {};

  if (input.expiresAt !== undefined) {
    data.expires_at = input.expiresAt;
  }

  if (input.revokedAt !== undefined) {
    data.revoked_at = input.revokedAt;
  }

  if (Object.keys(data).length === 0) {
    return prisma.userSession.findUnique({ where: { id } });
  }

  return prisma.userSession.update({
    where: { id },
    data,
  });
}

export async function deleteUserSession(id: string) {
  return prisma.userSession.delete({
    where: { id },
  });
}

export async function revokeUserSession(id: string) {
  return prisma.userSession.update({
    where: { id },
    data: { revoked_at: new Date() },
  });
}

export async function revokeAllUserSessions(userId: string) {
  return prisma.userSession.updateMany({
    where: {
      user_id: BigInt(userId),
      revoked_at: null,
    },
    data: {
      revoked_at: new Date(),
    },
  });
}

