import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import { createPost } from "@/lib/admin/posts";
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
    const { title, content, slug, thumbnail, categoryId, tagIds, isPublished } = body;

    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 },
      );
    }

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 },
      );
    }

    const post = await createPost({
      title,
      content,
      slug: slug || null,
      thumbnail: thumbnail || null,
      categoryId: categoryId || null,
      authorId: user.id,
      isPublished: isPublished || false,
      tagIds: tagIds || [],
    });

    revalidatePath("/blog");
    revalidatePath("/");

    return NextResponse.json(
      {
        post: {
          id: post.id.toString(),
          title: post.title,
          slug: post.slug,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create post", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to create post";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

