import { revalidatePath } from "next/cache";

import { getCategoriesSummary } from "@/lib/admin/categories";
import {
  AuthorOption,
  PostAdminSummary,
  createPost,
  deletePost,
  getAdminPosts,
  getAuthorOptions,
  updatePost,
} from "@/lib/admin/posts";
import { TagOption, getTagOptions } from "@/lib/admin/tags";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/shared/ui/breadcrumb";
import { Separator } from "@/components/shared/ui/separator";
import { SidebarTrigger } from "@/components/shared/ui/sidebar";

import { PostsDataTable } from "./posts-data-table";

export const dynamic = "force-dynamic";

async function createPostAction(formData: FormData) {
  "use server";

  const title = formData.get("title");
  const slug = formData.get("slug");
  const content = formData.get("content");
  const thumbnail = formData.get("thumbnail");
  const categoryId = formData.get("categoryId");
  const authorId = formData.get("authorId");
  const isPublished = formData.get("isPublished") === "on";
  const publishedAt = formData.get("publishedAt");
  const tagIds = formData
    .getAll("tagIds")
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    );

  if (typeof title !== "string") {
    throw new Error("Title is required");
  }

  if (typeof content !== "string") {
    throw new Error("Content is required");
  }

  if (typeof authorId !== "string" || !authorId) {
    throw new Error("Author is required");
  }

  await createPost({
    title,
    slug: typeof slug === "string" ? slug : null,
    content,
    thumbnail: typeof thumbnail === "string" ? thumbnail : null,
    categoryId: typeof categoryId === "string" && categoryId ? categoryId : null,
    authorId,
    isPublished,
    publishedAt:
      typeof publishedAt === "string" && publishedAt
        ? new Date(publishedAt)
        : null,
    tagIds,
  });

  revalidatePath("/admin/posts");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tag");
}

async function updatePostAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const title = formData.get("title");
  const slug = formData.get("slug");
  const content = formData.get("content");
  const thumbnail = formData.get("thumbnail");
  const categoryId = formData.get("categoryId");
  const authorId = formData.get("authorId");
  const isPublished = formData.get("isPublished") === "on";
  const publishedAt = formData.get("publishedAt");
  const tagIds = formData
    .getAll("tagIds")
    .filter(
      (value): value is string =>
        typeof value === "string" && value.trim().length > 0,
    );

  if (typeof id !== "string") {
    throw new Error("Post id is required");
  }

  if (typeof title !== "string") {
    throw new Error("Title is required");
  }

  if (typeof content !== "string") {
    throw new Error("Content is required");
  }

  if (typeof authorId !== "string" || !authorId) {
    throw new Error("Author is required");
  }

  await updatePost({
    id,
    title,
    slug: typeof slug === "string" ? slug : null,
    content,
    thumbnail: typeof thumbnail === "string" ? thumbnail : null,
    categoryId: typeof categoryId === "string" && categoryId ? categoryId : null,
    authorId,
    isPublished,
    publishedAt:
      typeof publishedAt === "string" && publishedAt
        ? new Date(publishedAt)
        : null,
    tagIds,
  });

  revalidatePath("/admin/posts");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tag");
}

async function deletePostAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Post id is required");
  }

  await deletePost(id);

  revalidatePath("/admin/posts");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tag");
}

type AdminPostsPageData = {
  posts: PostAdminSummary[];
  authors: AuthorOption[];
  categories: Awaited<ReturnType<typeof getCategoriesSummary>>;
  tags: TagOption[];
};

async function getPageData(): Promise<AdminPostsPageData> {
  const [posts, authors, categories, tags] = await Promise.all([
    getAdminPosts(),
    getAuthorOptions(),
    getCategoriesSummary(),
    getTagOptions(),
  ]);

  return {
    posts,
    authors,
    categories,
    tags,
  };
}

export default async function AdminPostsPage() {
  const { posts, authors, categories, tags } = await getPageData();

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 bg-slate-950/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage>Posts</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Post management</h1>
          <p className="text-sm text-slate-400">
            Publish new stories, update existing content, or archive posts.
          </p>
        </div>

        <PostsDataTable
          posts={posts}
          authors={authors}
          categories={categories}
          tags={tags}
          createPostAction={createPostAction}
          updatePostAction={updatePostAction}
          deletePostAction={deletePostAction}
        />
      </div>
    </div>
  );
}


