import crypto from "node:crypto";

import { cookies } from "next/headers";

import { prisma } from "@/lib/prisma";

const MARKETING_VISITOR_COOKIE = "bloge_marketing_visitor";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 * 5; // 5 years

function hashPassword(password: string) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function parseVisitorId(rawValue: string | undefined): bigint | null {
  if (!rawValue) return null;
  try {
    return BigInt(rawValue);
  } catch {
    return null;
  }
}

export async function getMarketingVisitorId(): Promise<bigint | null> {
  const store = await cookies();
  return parseVisitorId(store.get(MARKETING_VISITOR_COOKIE)?.value);
}

export async function ensureMarketingVisitor(): Promise<bigint> {
  const store = await cookies();
  const existingId = parseVisitorId(store.get(MARKETING_VISITOR_COOKIE)?.value);

  if (existingId) {
    const user = await prisma.user.findUnique({
      where: { id: existingId },
      select: { id: true },
    });

    if (user) {
      return user.id;
    }
  }

  const guestEmail = `visitor-${crypto.randomUUID()}@guest.bloge`;
  const randomPassword = crypto.randomBytes(32).toString("hex");

  const user = await prisma.user.create({
    data: {
      name: "Guest",
      email: guestEmail,
      password: hashPassword(randomPassword),
    },
    select: { id: true },
  });

  store.set(MARKETING_VISITOR_COOKIE, user.id.toString(), {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    httpOnly: false,
    sameSite: "lax",
  });

  return user.id;
}

export { MARKETING_VISITOR_COOKIE };
export { parseVisitorId as parseMarketingVisitorId };

