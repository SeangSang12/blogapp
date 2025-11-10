import { NextResponse } from "next/server";

import { getCategoryBySlug } from "@/lib/categories";
import { getPostsByCategorySlug } from "@/lib/posts";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;

  if (!slug) {
    return NextResponse.json(
      { error: "Category slug is required" },
      { status: 400 },
    );
  }

  try {
    const category = await getCategoryBySlug(slug);

    if (!category) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 },
      );
    }

    const posts = await getPostsByCategorySlug(slug);

    return NextResponse.json({
      category,
      posts,
    });
  } catch (error) {
    console.error(`Failed to fetch category ${slug}`, error);
    return NextResponse.json(
      { error: "Failed to fetch category" },
      { status: 500 },
    );
  }
}


