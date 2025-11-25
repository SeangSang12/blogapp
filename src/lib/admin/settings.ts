import { prisma } from "@/lib/prisma";

export type SettingSummary = {
  id: string;
  keyName: string;
  value: string | null;
  createdAt: string;
  updatedAt: string;
};

type NullableString = string | null | undefined;

const MAX_KEY_NAME_LENGTH = 100;

function assertKeyName(keyName: NullableString) {
  if (typeof keyName !== "string" || !keyName.trim()) {
    throw new Error("Setting key name is required");
  }
  const trimmed = keyName.trim();
  if (trimmed.length > MAX_KEY_NAME_LENGTH) {
    throw new Error(
      `Setting key name must be ${MAX_KEY_NAME_LENGTH} characters or less`,
    );
  }
  return trimmed;
}

function normalizeValue(value: NullableString) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function getSettingsSummary(): Promise<SettingSummary[]> {
  const settings = await prisma.setting.findMany({
    orderBy: [{ key_name: "asc" }],
  });

  return settings.map((setting) => ({
    id: setting.id.toString(),
    keyName: setting.key_name,
    value: setting.value,
    createdAt: setting.created_at.toISOString(),
    updatedAt: setting.updated_at.toISOString(),
  }));
}

export async function getSettingByKey(keyName: string) {
  return prisma.setting.findUnique({
    where: { key_name: keyName },
  });
}

export async function createSetting(input: {
  keyName: string;
  value?: NullableString;
}) {
  const keyName = assertKeyName(input.keyName);
  const value = normalizeValue(input.value);

  return prisma.setting.create({
    data: {
      key_name: keyName,
      value,
    },
  });
}

export async function updateSetting(input: {
  id?: string;
  keyName?: string;
  value?: NullableString;
}) {
  const data: {
    key_name?: string;
    value?: string | null;
  } = {};

  if (input.keyName !== undefined) {
    data.key_name = assertKeyName(input.keyName);
  }

  if (input.value !== undefined) {
    data.value = normalizeValue(input.value);
  }

  if (Object.keys(data).length === 0) {
    throw new Error("No fields to update");
  }

  if (input.id) {
    return prisma.setting.update({
      where: { id: BigInt(input.id) },
      data,
    });
  }

  if (input.keyName) {
    const keyName = assertKeyName(input.keyName);
    return prisma.setting.update({
      where: { key_name: keyName },
      data,
    });
  }

  throw new Error("Either id or keyName is required to update a setting");
}

export async function deleteSetting(idOrKey: string) {
  // Try as ID first (BigInt), then as key name
  const id = BigInt(idOrKey);
  if (!isNaN(Number(idOrKey)) && Number(idOrKey) > 0) {
    return prisma.setting.delete({
      where: { id },
    });
  }

  return prisma.setting.delete({
    where: { key_name: idOrKey },
  });
}

