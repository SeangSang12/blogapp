import { prisma } from "@/lib/prisma";
import crypto from "node:crypto";

// Helper function to hash passwords (matching admin users pattern)
export function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

// Verify password
export function verifyPassword(password: string, hash: string) {
  return hashPassword(password) === hash;
}

export type User = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  emailVerified: Date | null;
};

export type Session = {
  user: User;
  sessionId: string;
  expiresAt: Date;
};

export async function createSession(userId: string): Promise<Session> {
  const user = await prisma.user.findUnique({
    where: { id: BigInt(userId) },
    select: {
      id: true,
      name: true,
      email: true,
      avatar: true,
      bio: true,
      email_verified_at: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  // Store session in database
  await prisma.userSession.create({
    data: {
      id: sessionId,
      user_id: BigInt(userId),
      expires_at: expiresAt,
    },
  });

  const session: Session = {
    user: {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      emailVerified: user.email_verified_at,
    },
    sessionId,
    expiresAt,
  };

  return session;
}

export async function getSession(sessionId: string): Promise<Session | null> {
  if (!sessionId) return null;

  const dbSession = await prisma.userSession.findUnique({
    where: { id: sessionId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          bio: true,
          email_verified_at: true,
        },
      },
    },
  });

  if (!dbSession) return null;

  if (new Date() > dbSession.expires_at || dbSession.revoked_at) {
    await prisma.userSession.delete({ where: { id: sessionId } }).catch(() => {});
    return null;
  }

  const user = dbSession.user;
  return {
    user: {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      bio: user.bio,
      emailVerified: user.email_verified_at,
    },
    sessionId,
    expiresAt: dbSession.expires_at,
  };
}

export async function deleteSession(sessionId: string): Promise<void> {
  if (!sessionId) return;
  await prisma.userSession.delete({ where: { id: sessionId } }).catch(() => {});
}

export async function signIn(email: string, password: string): Promise<Session> {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  if (!verifyPassword(password, user.password)) {
    throw new Error("Invalid email or password");
  }

  return createSession(user.id.toString());
}

export async function signUp(
  email: string,
  password: string,
  name?: string,
): Promise<Session> {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("Email already exists");
  }

  const hashedPassword = hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name: name || email.split("@")[0],
    },
  });

  return createSession(user.id.toString());
}
