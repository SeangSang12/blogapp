import { prisma } from "@/lib/prisma";

export type AdminSessionSummary = {
  id: string;
  userId: string;
  userName: string | null;
  userEmail: string | null;
  ipAddress: string | null;
  userAgent: string | null;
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

const MAX_IP_ADDRESS_LENGTH = 45;
const MAX_USER_AGENT_LENGTH = 255;

function normalizeIpAddress(ipAddress: string | null | undefined) {
  if (typeof ipAddress !== "string") return null;
  const trimmed = ipAddress.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_IP_ADDRESS_LENGTH) {
    throw new Error(
      `IP address must be ${MAX_IP_ADDRESS_LENGTH} characters or less`,
    );
  }
  return trimmed;
}

function normalizeUserAgent(userAgent: string | null | undefined) {
  if (typeof userAgent !== "string") return null;
  const trimmed = userAgent.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_USER_AGENT_LENGTH) {
    throw new Error(
      `User agent must be ${MAX_USER_AGENT_LENGTH} characters or less`,
    );
  }
  return trimmed;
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

export async function getAdminSessionsSummary(): Promise<AdminSessionSummary[]> {
  const sessions = await prisma.adminSession.findMany({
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
    ipAddress: session.ip_address,
    userAgent: session.user_agent,
    expiresAt: session.expires_at.toISOString(),
    createdAt: session.created_at.toISOString(),
    revokedAt: session.revoked_at ? session.revoked_at.toISOString() : null,
    isActive:
      !session.revoked_at && new Date(session.expires_at).getTime() > now.getTime(),
  }));
}

export async function createAdminSession(input: {
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt: Date;
}) {
  if (!input.userId) {
    throw new Error("User is required");
  }

  const userId = BigInt(input.userId);
  const ipAddress = normalizeIpAddress(input.ipAddress);
  const userAgent = normalizeUserAgent(input.userAgent);

  return prisma.adminSession.create({
    data: {
      user_id: userId,
      ip_address: ipAddress,
      user_agent: userAgent,
      expires_at: input.expiresAt,
    },
  });
}

export async function updateAdminSession(input: {
  id: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt?: Date;
  revokedAt?: Date | null;
}) {
  const id = input.id;

  const data: {
    ip_address?: string | null;
    user_agent?: string | null;
    expires_at?: Date;
    revoked_at?: Date | null;
  } = {};

  if (input.ipAddress !== undefined) {
    data.ip_address = normalizeIpAddress(input.ipAddress);
  }

  if (input.userAgent !== undefined) {
    data.user_agent = normalizeUserAgent(input.userAgent);
  }

  if (input.expiresAt !== undefined) {
    data.expires_at = input.expiresAt;
  }

  if (input.revokedAt !== undefined) {
    data.revoked_at = input.revokedAt;
  }

  if (Object.keys(data).length === 0) {
    return prisma.adminSession.findUnique({ where: { id } });
  }

  return prisma.adminSession.update({
    where: { id },
    data,
  });
}

export async function deleteAdminSession(id: string) {
  return prisma.adminSession.delete({
    where: { id },
  });
}

