import crypto from "node:crypto";

import { prisma } from "@/lib/prisma";

type NullableString = string | null | undefined;

export type RoleOption = {
  id: string;
  name: string;
};

export type UserAdminSummary = {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  bio: string | null;
  roleId: string | null;
  roleName: string | null;
  createdAt: string;
  updatedAt: string;
};

function toNullableBigInt(value: NullableString) {
  if (!value) return null;
  return BigInt(value);
}

function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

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

export async function getAdminUsers(): Promise<UserAdminSummary[]> {
  const users = await prisma.user.findMany({
    orderBy: [{ updated_at: "desc" }],
    include: {
      role: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return users.map((user) => ({
    id: user.id.toString(),
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    bio: user.bio,
    roleId: user.role_id ? user.role_id.toString() : null,
    roleName: user.role?.name ?? null,
    createdAt: user.created_at.toISOString(),
    updatedAt: user.updated_at.toISOString(),
  }));
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  avatar?: NullableString;
  bio?: NullableString;
  roleId?: NullableString;
}) {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!name) {
    throw new Error("Name is required");
  }

  if (!email) {
    throw new Error("Email is required");
  }

  if (!password) {
    throw new Error("Password is required");
  }

  const roleId = toNullableBigInt(input.roleId);

  return prisma.user.create({
    data: {
      name,
      email,
      password: hashPassword(password),
      avatar: input.avatar?.trim() || null,
      bio: input.bio?.trim() || null,
      role_id: roleId,
    },
  });
}

export async function updateUser(input: {
  id: string;
  name?: NullableString;
  email?: NullableString;
  password?: NullableString;
  avatar?: NullableString;
  bio?: NullableString;
  roleId?: NullableString;
}) {
  const id = BigInt(input.id);

  const data: {
    name?: string;
    email?: string;
    password?: string;
    avatar?: string | null;
    bio?: string | null;
    role_id?: bigint | null;
  } = {};

  if (typeof input.name === "string") {
    const name = input.name.trim();
    if (!name) {
      throw new Error("Name is required");
    }
    data.name = name;
  }

  if (typeof input.email === "string") {
    const email = input.email.trim().toLowerCase();
    if (!email) {
      throw new Error("Email is required");
    }
    data.email = email;
  }

  if (typeof input.password === "string") {
    const password = input.password.trim();
    if (password) {
      data.password = hashPassword(password);
    }
  }

  if (input.avatar !== undefined) {
    data.avatar = input.avatar?.trim() || null;
  }

  if (input.bio !== undefined) {
    data.bio = input.bio?.trim() || null;
  }

  if (input.roleId !== undefined) {
    data.role_id = toNullableBigInt(input.roleId);
  }

  if (Object.keys(data).length === 0) {
    return prisma.user.findUnique({ where: { id } });
  }

  return prisma.user.update({
    where: { id },
    data,
  });
}

export async function deleteUser(id: string) {
  return prisma.user.delete({
    where: { id: BigInt(id) },
  });
}

