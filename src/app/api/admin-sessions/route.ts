import { NextResponse } from "next/server";

import {
  createAdminSession,
  deleteAdminSession,
  getAdminSessionsSummary,
  updateAdminSession,
} from "@/lib/admin/admin-sessions";

export async function GET() {
  try {
    const adminSessions = await getAdminSessionsSummary();
    return NextResponse.json({ adminSessions });
  } catch (error) {
    console.error("Failed to fetch admin sessions", error);
    return NextResponse.json(
      { error: "Failed to fetch admin sessions" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, ipAddress, userAgent, expiresAt } = body;

    if (!userId || typeof userId !== "string") {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 },
      );
    }

    if (!expiresAt) {
      return NextResponse.json(
        { error: "Expires at date is required" },
        { status: 400 },
      );
    }

    const session = await createAdminSession({
      userId,
      ipAddress,
      userAgent,
      expiresAt: new Date(expiresAt),
    });

    return NextResponse.json(
      {
        session: {
          id: session.id,
          userId: session.user_id.toString(),
          ipAddress: session.ip_address,
          userAgent: session.user_agent,
          expiresAt: session.expires_at.toISOString(),
          createdAt: session.created_at.toISOString(),
          revokedAt: session.revoked_at?.toISOString() ?? null,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create admin session", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to create admin session";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ipAddress, userAgent, expiresAt, revokedAt } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 },
      );
    }

    const session = await updateAdminSession({
      id,
      ipAddress,
      userAgent,
      expiresAt: expiresAt ? new Date(expiresAt) : undefined,
      revokedAt: revokedAt !== undefined ? (revokedAt ? new Date(revokedAt) : null) : undefined,
    });

    return NextResponse.json({
      session: session
        ? {
            id: session.id,
            userId: session.user_id.toString(),
            ipAddress: session.ip_address,
            userAgent: session.user_agent,
            expiresAt: session.expires_at.toISOString(),
            createdAt: session.created_at.toISOString(),
            revokedAt: session.revoked_at?.toISOString() ?? null,
          }
        : null,
    });
  } catch (error) {
    console.error("Failed to update admin session", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to update admin session";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Session ID is required" },
        { status: 400 },
      );
    }

    await deleteAdminSession(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete admin session", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to delete admin session";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

