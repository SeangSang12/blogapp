import { prisma } from "@/lib/prisma";

export type AdminWidgetSummary = {
  id: string;
  key: string;
  title: string;
  description: string | null;
  position: number;
  config: unknown;
  isEnabled: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    id: string;
    name: string | null;
    email: string;
  } | null;
  updatedBy: {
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

const MAX_KEY_LENGTH = 100;
const MAX_TITLE_LENGTH = 150;
const MAX_DESCRIPTION_LENGTH = 255;

function assertKey(key: NullableString) {
  if (typeof key !== "string" || !key.trim()) {
    throw new Error("Widget key is required");
  }
  const trimmed = key.trim();
  if (trimmed.length > MAX_KEY_LENGTH) {
    throw new Error(`Widget key must be ${MAX_KEY_LENGTH} characters or less`);
  }
  return trimmed;
}

function assertTitle(title: NullableString) {
  if (typeof title !== "string" || !title.trim()) {
    throw new Error("Widget title is required");
  }
  const trimmed = title.trim();
  if (trimmed.length > MAX_TITLE_LENGTH) {
    throw new Error(`Widget title must be ${MAX_TITLE_LENGTH} characters or less`);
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

export async function getWidgetsSummary(): Promise<AdminWidgetSummary[]> {
  const widgets = await prisma.adminWidget.findMany({
    orderBy: [{ position: "asc" }, { created_at: "desc" }],
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      updatedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return widgets.map((widget) => ({
    id: widget.id.toString(),
    key: widget.key,
    title: widget.title,
    description: widget.description,
    position: widget.position,
    config: widget.config,
    isEnabled: widget.is_enabled,
    createdAt: widget.created_at.toISOString(),
    updatedAt: widget.updated_at.toISOString(),
    createdBy: widget.createdBy
      ? {
          id: widget.createdBy.id.toString(),
          name: widget.createdBy.name,
          email: widget.createdBy.email,
        }
      : null,
    updatedBy: widget.updatedBy
      ? {
          id: widget.updatedBy.id.toString(),
          name: widget.updatedBy.name,
          email: widget.updatedBy.email,
        }
      : null,
  }));
}

export async function createWidget(input: {
  key: string;
  title: string;
  description?: NullableString;
  position?: number;
  config?: unknown;
  isEnabled?: boolean;
  createdBy?: NullableString;
}) {
  const key = assertKey(input.key);
  const title = assertTitle(input.title);
  const description = normalizeDescription(input.description);
  const createdBy = toNullableBigInt(input.createdBy);

  return prisma.adminWidget.create({
    data: {
      key,
      title,
      description,
      position: input.position ?? 0,
      config: input.config ?? undefined,
      is_enabled: input.isEnabled ?? true,
      created_by: createdBy,
    },
  });
}

export async function updateWidget(input: {
  id: string;
  key?: NullableString;
  title?: NullableString;
  description?: NullableString;
  position?: number;
  config?: unknown;
  isEnabled?: boolean;
  updatedBy?: NullableString;
}) {
  const id = BigInt(input.id);

  const data: {
    key?: string;
    title?: string;
    description?: string | null;
    position?: number;
    config?: unknown;
    is_enabled?: boolean;
    updated_by?: bigint | null;
  } = {};

  if (input.key !== undefined) {
    data.key = assertKey(input.key);
  }

  if (input.title !== undefined) {
    data.title = assertTitle(input.title);
  }

  if (input.description !== undefined) {
    data.description = normalizeDescription(input.description);
  }

  if (input.position !== undefined) {
    data.position = input.position;
  }

  if (input.config !== undefined) {
    data.config = input.config;
  }

  if (input.isEnabled !== undefined) {
    data.is_enabled = input.isEnabled;
  }

  if (input.updatedBy !== undefined) {
    const updatedBy = toNullableBigInt(input.updatedBy);
    data.updated_by = updatedBy;
  }

  if (Object.keys(data).length === 0) {
    return prisma.adminWidget.findUnique({ where: { id } });
  }

  return prisma.adminWidget.update({
    where: { id },
    data: data as any,
  });
}

export async function deleteWidget(id: string) {
  return prisma.adminWidget.delete({
    where: { id: BigInt(id) },
  });
}

export async function reorderWidgets(ids: string[]) {
  const updates = ids.map((id, index) =>
    prisma.adminWidget.update({
      where: { id: BigInt(id) },
      data: { position: index },
    }),
  );

  return Promise.all(updates);
}

