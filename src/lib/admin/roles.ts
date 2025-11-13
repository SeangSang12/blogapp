import { prisma } from "@/lib/prisma";

export type RoleSummary = {
  id: string;
  name: string;
  description: string | null;
  userCount: number;
  permissionCount: number;
};

type NullableString = string | null | undefined;

function assertName(name: NullableString) {
  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Role name is required");
  }
  return name.trim();
}

function normalizeDescription(description: NullableString) {
  if (typeof description !== "string") return null;
  const trimmed = description.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getRolesSummary(): Promise<RoleSummary[]> {
  const roles = await prisma.role.findMany({
    orderBy: [{ name: "asc" }],
    include: {
      _count: {
        select: {
          users: true,
          role_permissions: true,
        },
      },
    },
  });

  return roles.map((role) => ({
    id: role.id.toString(),
    name: role.name,
    description: role.description,
    userCount: role._count.users,
    permissionCount: role._count.role_permissions,
  }));
}

export async function createRole(input: {
  name: string;
  description?: NullableString;
}) {
  const name = assertName(input.name);
  const description = normalizeDescription(input.description);

  return prisma.role.create({
    data: {
      name,
      description,
    },
  });
}

export async function updateRole(input: {
  id: string;
  name?: NullableString;
  description?: NullableString;
}) {
  const id = BigInt(input.id);

  const data: {
    name?: string;
    description?: string | null;
  } = {};

  if (input.name !== undefined) {
    data.name = assertName(input.name);
  }

  if (input.description !== undefined) {
    data.description = normalizeDescription(input.description);
  }

  if (Object.keys(data).length === 0) {
    return prisma.role.findUnique({ where: { id } });
  }

  return prisma.role.update({
    where: { id },
    data,
  });
}

export async function deleteRole(id: string) {
  return prisma.role.delete({
    where: { id: BigInt(id) },
  });
}


