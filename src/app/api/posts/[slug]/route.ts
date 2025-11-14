import { NextResponse } from "next/server";

import { getPostBySlugOrId } from "@/lib/posts";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;

  if (!slug) {
    return NextResponse.json(
      { error: "Post slug or ID is required" },
      { status: 400 },
    );
  }

  try {
    const post = await getPostBySlugOrId(slug);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (error) {
    console.error(`Failed to fetch post ${slug}`, error);
    return NextResponse.json(
      { error: "Failed to fetch post" },
      { status: 500 },
    );
  }
}

