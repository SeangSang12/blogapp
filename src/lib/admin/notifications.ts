import { prisma } from "@/lib/prisma";

export type NotificationSummary = {
  id: string;
  type: string;
  data: unknown;
  isRead: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
};

export type UserOption = {
  id: string;
  name: string;
  email: string;
};

type NullableString = string | null | undefined;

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

export async function getNotificationsSummary(): Promise<NotificationSummary[]> {
  const notifications = await prisma.notification.findMany({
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

  return notifications.map((notification) => ({
    id: notification.id.toString(),
    type: notification.type,
    data: notification.data,
    isRead: notification.is_read,
    createdAt: notification.created_at.toISOString(),
    user: {
      id: notification.user.id.toString(),
      name: notification.user.name,
      email: notification.user.email,
    },
  }));
}

export async function createNotification(input: {
  userId: string;
  type: string;
  data?: unknown;
  isRead?: boolean;
}) {
  const type = input.type.trim();
  if (!type) {
    throw new Error("Notification type is required");
  }

  if (type.length > 100) {
    throw new Error("Notification type must be 100 characters or less");
  }

  const userId = BigInt(input.userId);

  const createData: {
    user_id: bigint;
    type: string;
    data?: never;
    is_read: boolean;
  } = {
    user_id: userId,
    type,
    is_read: input.isRead ?? false,
  };

  if (input.data !== null && input.data !== undefined) {
    createData.data = input.data as never;
  }

  return prisma.notification.create({
    data: createData,
  });
}

export async function updateNotification(input: {
  id: string;
  type?: NullableString;
  data?: unknown;
  isRead?: boolean;
}) {
  const id = BigInt(input.id);

  const updateData: {
    type?: string;
    data?: never;
    is_read?: boolean;
  } = {};

  if (typeof input.type === "string") {
    const type = input.type.trim();
    if (!type) {
      throw new Error("Notification type is required");
    }
    if (type.length > 100) {
      throw new Error("Notification type must be 100 characters or less");
    }
    updateData.type = type;
  }

  if (input.data !== undefined) {
    if (input.data !== null) {
      updateData.data = input.data as never;
    }
  }

  if (input.isRead !== undefined) {
    updateData.is_read = input.isRead;
  }

  if (Object.keys(updateData).length === 0) {
    return prisma.notification.findUnique({ where: { id } });
  }

  return prisma.notification.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteNotification(id: string) {
  return prisma.notification.delete({
    where: { id: BigInt(id) },
  });
}

export async function markNotificationAsRead(id: string) {
  return prisma.notification.update({
    where: { id: BigInt(id) },
    data: { is_read: true },
  });
}

export async function markAllNotificationsAsRead(userId: string) {
  return prisma.notification.updateMany({
    where: {
      user_id: BigInt(userId),
      is_read: false,
    },
    data: {
      is_read: true,
    },
  });
}

