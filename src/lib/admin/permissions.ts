import { prisma } from "@/lib/prisma";

export type PermissionSummary = {
  id: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  roleCount: number;
};

type NullableString = string | null | undefined;

const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 255;

function assertName(name: NullableString) {
  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Permission name is required");
  }
  const trimmed = name.trim();
  if (trimmed.length > MAX_NAME_LENGTH) {
    throw new Error(`Permission name must be ${MAX_NAME_LENGTH} characters or less`);
  }
  return trimmed;
}

function normalizeDescription(description: NullableString) {
  if (typeof description !== "string") return null;
  const trimmed = description.trim();
  if (trimmed.length > MAX_DESCRIPTION_LENGTH) {
    throw new Error(
      `Description must be ${MAX_DESCRIPTION_LENGTH} characters or less`,
    );
  }
  return trimmed.length > 0 ? trimmed : null;
}

export async function getPermissionsSummary(): Promise<PermissionSummary[]> {
  const permissions = await prisma.permission.findMany({
    orderBy: [{ name: "asc" }],
    include: {
      _count: {
        select: {
          role_permissions: true,
        },
      },
    },
  });

  return permissions.map((permission) => ({
    id: permission.id.toString(),
    name: permission.name,
    description: permission.description,
    createdAt: permission.created_at.toISOString(),
    updatedAt: permission.updated_at.toISOString(),
    roleCount: permission._count.role_permissions,
  }));
}

export async function createPermission(input: {
  name: string;
  description?: NullableString;
}) {
  const name = assertName(input.name);
  const description = normalizeDescription(input.description);

  return prisma.permission.create({
    data: {
      name,
      description,
    },
  });
}

export async function updatePermission(input: {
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
    return prisma.permission.findUnique({ where: { id } });
  }

  return prisma.permission.update({
    where: { id },
    data,
  });
}

export async function deletePermission(id: string) {
  return prisma.permission.delete({
    where: { id: BigInt(id) },
  });
}

