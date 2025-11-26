import { prisma } from "@/lib/prisma";

export type AdminAuditLogSummary = {
  id: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: unknown;
  ipAddress: string | null;
  createdAt: string;
  actor: {
    id: string;
    name: string | null;
    email: string;
  } | null;
};

export type UserOption = {
  id: string;
  name: string;
  email: string;
};

type NullableString = string | null | undefined;

function toNullableBigInt(value: NullableString) {
  if (!value) return null;
  return BigInt(value);
}

const MAX_ACTION_LENGTH = 150;
const MAX_RESOURCE_TYPE_LENGTH = 100;
const MAX_RESOURCE_ID_LENGTH = 150;
const MAX_IP_ADDRESS_LENGTH = 45;

function assertAction(action: NullableString) {
  if (typeof action !== "string" || !action.trim()) {
    throw new Error("Action is required");
  }
  const trimmed = action.trim();
  if (trimmed.length > MAX_ACTION_LENGTH) {
    throw new Error(`Action must be ${MAX_ACTION_LENGTH} characters or less`);
  }
  return trimmed;
}

function assertResourceType(resourceType: NullableString) {
  if (typeof resourceType !== "string" || !resourceType.trim()) {
    throw new Error("Resource type is required");
  }
  const trimmed = resourceType.trim();
  if (trimmed.length > MAX_RESOURCE_TYPE_LENGTH) {
    throw new Error(
      `Resource type must be ${MAX_RESOURCE_TYPE_LENGTH} characters or less`,
    );
  }
  return trimmed;
}

function normalizeResourceId(resourceId: NullableString) {
  if (typeof resourceId !== "string") return null;
  const trimmed = resourceId.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_RESOURCE_ID_LENGTH) {
    throw new Error(
      `Resource ID must be ${MAX_RESOURCE_ID_LENGTH} characters or less`,
    );
  }
  return trimmed;
}

function normalizeIpAddress(ipAddress: NullableString) {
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

export async function getAuditLogsSummary(): Promise<AdminAuditLogSummary[]> {
  const auditLogs = await prisma.adminAuditLog.findMany({
    orderBy: [{ created_at: "desc" }],
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return auditLogs.map((log) => ({
    id: log.id.toString(),
    action: log.action,
    resourceType: log.resource_type,
    resourceId: log.resource_id,
    metadata: log.metadata,
    ipAddress: log.ip_address,
    createdAt: log.created_at.toISOString(),
    actor: log.actor
      ? {
          id: log.actor.id.toString(),
          name: log.actor.name,
          email: log.actor.email,
        }
      : null,
  }));
}

export async function createAuditLog(input: {
  actorId?: NullableString;
  action: string;
  resourceType: string;
  resourceId?: NullableString;
  metadata?: unknown;
  ipAddress?: NullableString;
}) {
  const action = assertAction(input.action);
  const resourceType = assertResourceType(input.resourceType);
  const resourceId = normalizeResourceId(input.resourceId);
  const actorId = toNullableBigInt(input.actorId);
  const ipAddress = normalizeIpAddress(input.ipAddress);

  return prisma.adminAuditLog.create({
    data: {
      actor_id: actorId,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      metadata: input.metadata ?? undefined,
      ip_address: ipAddress,
    },
  });
}

export async function deleteAuditLog(id: string) {
  return prisma.adminAuditLog.delete({
    where: { id: BigInt(id) },
  });
}

export async function getAuditLogsByResource(
  resourceType: string,
  resourceId: string,
) {
  return prisma.adminAuditLog.findMany({
    where: {
      resource_type: resourceType,
      resource_id: resourceId,
    },
    orderBy: [{ created_at: "desc" }],
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function getAuditLogsByActor(actorId: string) {
  return prisma.adminAuditLog.findMany({
    where: {
      actor_id: BigInt(actorId),
    },
    orderBy: [{ created_at: "desc" }],
    include: {
      actor: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

