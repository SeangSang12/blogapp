import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { signUp } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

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

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 },
      );
    }

    const session = await signUp(email, password, name);
    const cookieStore = await cookies();

    cookieStore.set("session", session.sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return NextResponse.json({ user: session.user }, { status: 201 });
  } catch (error) {
    console.error("Sign up error", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to sign up";
    return NextResponse.json({ error: errorMessage }, { status: 400 });
  }
}

