import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { deleteSession, getSession } from "@/lib/auth";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("session")?.value;

    if (sessionId) {
      await deleteSession(sessionId);
    }

    cookieStore.delete("session");

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Sign out error", error);
    return NextResponse.json(
      { error: "Failed to sign out" },
      { status: 500 },
    );
  }
}

