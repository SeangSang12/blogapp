import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { signIn } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 },
      );
    }

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 },
      );
    }

    const session = await signIn(email, password);
    const cookieStore = await cookies();

    cookieStore.set("session", session.sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return NextResponse.json({ user: session.user });
  } catch (error) {
    console.error("Sign in error", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to sign in";
    return NextResponse.json({ error: errorMessage }, { status: 401 });
  }
}

