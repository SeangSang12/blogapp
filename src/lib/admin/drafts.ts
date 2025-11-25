import { prisma } from "@/lib/prisma";

export type DraftSummary = {
  id: string;
  title: string;
  content: string | null;
  thumbnail: string | null;
  savedAt: string;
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

function toNullableString(value: NullableString) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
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

export async function getDraftsSummary(): Promise<DraftSummary[]> {
  const drafts = await prisma.draft.findMany({
    orderBy: [{ saved_at: "desc" }],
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

  return drafts.map((draft) => ({
    id: draft.id.toString(),
    title: draft.title,
    content: draft.content,
    thumbnail: draft.thumbnail,
    savedAt: draft.saved_at.toISOString(),
    user: {
      id: draft.user.id.toString(),
      name: draft.user.name,
      email: draft.user.email,
    },
  }));
}

export async function createDraft(input: {
  userId: string;
  title: string;
  content?: NullableString;
  thumbnail?: NullableString;
}) {
  const title = input.title.trim();
  if (!title) {
    throw new Error("Draft title is required");
  }

  if (title.length > 255) {
    throw new Error("Draft title must be 255 characters or less");
  }

  const userId = BigInt(input.userId);
  const content = toNullableString(input.content);
  const thumbnail = toNullableString(input.thumbnail);

  if (thumbnail && thumbnail.length > 255) {
    throw new Error("Thumbnail path must be 255 characters or less");
  }

  return prisma.draft.create({
    data: {
      user_id: userId,
      title,
      content,
      thumbnail,
    },
  });
}

export async function updateDraft(input: {
  id: string;
  title?: NullableString;
  content?: NullableString;
  thumbnail?: NullableString;
}) {
  const id = BigInt(input.id);

  const data: {
    title?: string;
    content?: string | null;
    thumbnail?: string | null;
  } = {};

  if (typeof input.title === "string") {
    const title = input.title.trim();
    if (!title) {
      throw new Error("Draft title is required");
    }
    if (title.length > 255) {
      throw new Error("Draft title must be 255 characters or less");
    }
    data.title = title;
  }

  if (input.content !== undefined) {
    data.content = toNullableString(input.content);
  }

  if (input.thumbnail !== undefined) {
    const thumbnail = toNullableString(input.thumbnail);
    if (thumbnail && thumbnail.length > 255) {
      throw new Error("Thumbnail path must be 255 characters or less");
    }
    data.thumbnail = thumbnail;
  }

  if (Object.keys(data).length === 0) {
    return prisma.draft.findUnique({ where: { id } });
  }

  return prisma.draft.update({
    where: { id },
    data,
  });
}

export async function deleteDraft(id: string) {
  return prisma.draft.delete({
    where: { id: BigInt(id) },
  });
}

