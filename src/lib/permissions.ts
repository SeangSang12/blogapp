import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/lib/permissions-client";

export async function getUserRole(userId: string): Promise<UserRole> {
  const user = await prisma.user.findUnique({
    where: { id: BigInt(userId) },
    include: {
      role: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!user) return null;

  // Normalize role name (handle case variations)
  const roleName = user.role?.name;
  if (!roleName) return "Default";

  const normalized = roleName.toLowerCase().trim();
  if (normalized === "super admin" || normalized === "superadmin") {
    return "super admin";
  }
  if (normalized === "admin") {
    return "admin";
  }
  if (normalized === "user") {
    return "User";
  }
  return "Default";
}

// Re-export client-safe functions for server-side use
export { canModifyComment, hasAdminAccess, type UserRole } from "@/lib/permissions-client";

