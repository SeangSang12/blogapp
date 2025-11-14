import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function POST(request: Request) {
  try {
    let user;
    try {
      user = await requireAuth();
    } catch (error) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const body = await request.json();
    const { followingId } = body;

    if (!followingId || typeof followingId !== "string") {
      return NextResponse.json(
        { error: "Following ID is required" },
        { status: 400 },
      );
    }

    if (user.id === followingId) {
      return NextResponse.json(
        { error: "Cannot follow yourself" },
        { status: 400 },
      );
    }

    const followerId = BigInt(user.id);
    const targetFollowingId = BigInt(followingId);

    // Check if already following
    const existing = await prisma.follower.findUnique({
      where: {
        follower_id_following_id: {
          follower_id: followerId,
          following_id: targetFollowingId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Already following this user" },
        { status: 400 },
      );
    }

    await prisma.follower.create({
      data: {
        follower_id: followerId,
        following_id: targetFollowingId,
      },
    });

    revalidatePath("/");
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Failed to follow user", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to follow user";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    let user;
    try {
      user = await requireAuth();
    } catch (error) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const followingId = searchParams.get("followingId");

    if (!followingId || typeof followingId !== "string") {
      return NextResponse.json(
        { error: "Following ID is required" },
        { status: 400 },
      );
    }

    const followerId = BigInt(user.id);
    const targetFollowingId = BigInt(followingId);

    await prisma.follower.deleteMany({
      where: {
        follower_id: followerId,
        following_id: targetFollowingId,
      },
    });

    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to unfollow user", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to unfollow user";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

