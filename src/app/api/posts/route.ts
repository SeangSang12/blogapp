import { NextResponse } from "next/server";

import {
  getMostReadPosts,
  getPostBySlugOrId,
  getPublishedPosts,
} from "@/lib/posts";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");
    const limit = searchParams.get("limit");
    const type = searchParams.get("type"); // "most-read" or default "recent"
    const viewerUserId = searchParams.get("viewerUserId");

    // Get single post by slug or ID
    if (slug) {
      const post = await getPostBySlugOrId(slug);
      if (!post) {
        return NextResponse.json(
          { error: "Post not found" },
          { status: 404 },
        );
      }
      return NextResponse.json({ post });
    }

    // Get list of posts
    const postLimit = limit ? parseInt(limit, 10) : undefined;
    const options = viewerUserId
      ? { viewerUserId: BigInt(viewerUserId) }
      : undefined;

    const posts =
      type === "most-read"
        ? await getMostReadPosts(postLimit, options)
        : await getPublishedPosts(postLimit, options);

    return NextResponse.json({ posts });
  } catch (error) {
    console.error("Failed to fetch posts", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 },
    );
  }
}

