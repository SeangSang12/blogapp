export type UserRole = "super admin" | "admin" | "User" | "Default" | null;

/**
 * Client-safe function to check if a user can modify (edit/delete) a comment.
 * This is a pure function with no server dependencies.
 * 
 * Permission Rules:
 * - Super admin & Admin: Can edit/delete any comment (full access)
 * - Default & User roles: Can only edit/delete their own comments
 * - Note: Reply is always allowed for all users (checked separately)
 */
export function canModifyComment(
  userRole: UserRole,
  commentOwnerId: string,
  currentUserId: string,
): boolean {
  // Super admin and admin can modify any comment
  if (userRole === "super admin" || userRole === "admin") {
    return true;
  }

  // Default and User roles can only modify their own comments
  if (userRole === "Default" || userRole === "User") {
    return commentOwnerId === currentUserId;
  }

  // If no role or unrecognized role, can only modify own comments
  return commentOwnerId === currentUserId;
}

export function hasAdminAccess(userRole: UserRole): boolean {
  return userRole === "super admin" || userRole === "admin";
}

