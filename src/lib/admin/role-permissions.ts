import { prisma } from "@/lib/prisma";

export type RolePermissionSummary = {
  roleId: string;
  permissionId: string;
  assignedAt: string;
  roleName: string | null;
  permissionName: string | null;
};

export type RoleOption = {
  id: string;
  name: string;
};

export type PermissionOption = {
  id: string;
  name: string;
};

export async function getRoleOptions(): Promise<RoleOption[]> {
  const roles = await prisma.role.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
    },
  });

  return roles.map((role) => ({
    id: role.id.toString(),
    name: role.name,
  }));
}

export async function getPermissionOptions(): Promise<PermissionOption[]> {
  const permissions = await prisma.permission.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
    },
  });

  return permissions.map((permission) => ({
    id: permission.id.toString(),
    name: permission.name,
  }));
}

export async function getRolePermissionsSummary(): Promise<RolePermissionSummary[]> {
  const rolePermissions = await prisma.rolePermission.findMany({
    orderBy: [{ assigned_at: "desc" }],
    include: {
      role: {
        select: {
          id: true,
          name: true,
        },
      },
      permission: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return rolePermissions.map((rp) => ({
    roleId: rp.role_id.toString(),
    permissionId: rp.permission_id.toString(),
    assignedAt: rp.assigned_at.toISOString(),
    roleName: rp.role?.name ?? null,
    permissionName: rp.permission?.name ?? null,
  }));
}

export async function createRolePermission(input: {
  roleId: string;
  permissionId: string;
}) {
  if (!input.roleId) {
    throw new Error("Role is required");
  }

  if (!input.permissionId) {
    throw new Error("Permission is required");
  }

  const roleId = BigInt(input.roleId);
  const permissionId = BigInt(input.permissionId);

  return prisma.rolePermission.create({
    data: {
      role_id: roleId,
      permission_id: permissionId,
    },
  });
}

export async function deleteRolePermission(input: {
  roleId: string;
  permissionId: string;
}) {
  const roleId = BigInt(input.roleId);
  const permissionId = BigInt(input.permissionId);

  return prisma.rolePermission.delete({
    where: {
      role_id_permission_id: {
        role_id: roleId,
        permission_id: permissionId,
      },
    },
  });
}

