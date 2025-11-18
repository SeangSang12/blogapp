import { NextResponse } from "next/server";

import { getPostsByTag } from "@/lib/posts";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;

  if (!slug) {
    return NextResponse.json(
      { error: "Tag slug is required" },
      { status: 400 },
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const viewerUserId = searchParams.get("viewerUserId");
    const options = viewerUserId
      ? { viewerUserId: BigInt(viewerUserId) }
      : undefined;

    const posts = await getPostsByTag(slug, options);

    return NextResponse.json({
      tag: { slug },
      posts,
    });
  } catch (error) {
    console.error(`Failed to fetch posts for tag ${slug}`, error);
    return NextResponse.json(
      { error: "Failed to fetch posts for tag" },
      { status: 500 },
    );
  }
}

