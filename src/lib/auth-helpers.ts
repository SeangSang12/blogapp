import { cookies } from "next/headers";
import { getSession } from "@/lib/auth";
import { getUserRole, type UserRole } from "@/lib/permissions";

export type UserWithRole = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  emailVerified: Date | null;
  role: UserRole;
};

export async function getCurrentUser(): Promise<UserWithRole | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("session")?.value;

  if (!sessionId) {
    return null;
  }

  const session = await getSession(sessionId);
  if (!session) {
    return null;
  }

  const role = await getUserRole(session.user.id);

  return {
    ...session.user,
    role,
  };
}

export async function requireAuth(): Promise<UserWithRole> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

