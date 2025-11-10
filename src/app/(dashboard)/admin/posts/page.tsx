import { revalidatePath } from "next/cache";

import {
  getCategoriesSummary,
} from "@/lib/admin/categories";
import {
  AuthorOption,
  PostAdminSummary,
  createPost,
  deletePost,
  getAdminPosts,
  getAuthorOptions,
  updatePost,
} from "@/lib/admin/posts";
import {
  TagOption,
  getTagOptions,
} from "@/lib/admin/tags";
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

function formatDateTimeLocal(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const pad = (num: number) => num.toString().padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatDisplayDate(value: string | null) {
  if (!value) return "Draft";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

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

        <div className="grid gap-6 xl:grid-cols-[1.6fr_2.4fr]">
          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Create post</h2>
            <p className="mt-1 text-sm text-slate-400">
              Draft a new story and optionally publish immediately.
            </p>
            <form action={createPostAction} className="mt-4 space-y-4 text-sm">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Title</span>
                <input
                  name="title"
                  required
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="e.g. Mastering Prisma with Next.js"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Slug</span>
                <input
                  name="slug"
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="mastering-prisma"
                />
                <span className="text-xs text-slate-500">
                  Leave empty to auto-generate from the title.
                </span>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Thumbnail URL</span>
                <input
                  name="thumbnail"
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="https://images.example.com/post.jpg"
                />
              </label>
              <div className="grid gap-4 lg:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Author</span>
                  <select
                    name="authorId"
                    required
                    className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Select author</option>
                    {authors.map((author) => (
                      <option key={author.id} value={author.id}>
                        {author.name} ({author.email})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Category</span>
                  <select
                    name="categoryId"
                    className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {tags.length > 0 && (
                <fieldset className="space-y-2">
                  <span className="font-medium text-slate-200">Tags</span>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <label
                        key={tag.id}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/40 px-3 py-1 text-xs text-slate-200"
                      >
                        <input
                          type="checkbox"
                          name="tagIds"
                          value={tag.id}
                          className="size-3 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                        <span>#{tag.name}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Content</span>
                <textarea
                  name="content"
                  required
                  rows={10}
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="Write your story..."
                />
              </label>
              <div className="grid gap-4 lg:grid-cols-2">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    name="isPublished"
                    className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                  />
                  <span>Publish immediately</span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">
                    Publish date (optional)
                  </span>
                  <input
                    type="datetime-local"
                    name="publishedAt"
                    className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                  />
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-400"
              >
                Create post
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Manage posts</h2>
            <p className="mt-1 text-sm text-slate-400">
              Update content, adjust metadata, or archive posts you no longer need.
            </p>
            <div className="mt-4 space-y-6">
              {posts.length === 0 && (
                <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-400">
                  No posts have been published yet.
                </p>
              )}
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"
                >
                  <header className="space-y-1">
                    <h3 className="text-lg font-semibold text-white">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Last updated{" "}
                      <span className="font-medium text-slate-200">
                        {formatDisplayDate(post.updatedAt)}
                      </span>
                      {" · "}
                      Status:{" "}
                      <span
                        className={`font-semibold ${
                          post.isPublished ? "text-teal-300" : "text-amber-300"
                        }`}
                      >
                        {post.isPublished ? "Published" : "Draft"}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Published: {formatDisplayDate(post.publishedAt)}
                    </p>
                  </header>

                  <form
                    action={updatePostAction}
                    className="mt-4 space-y-4 text-sm text-slate-200"
                  >
                    <input type="hidden" name="id" value={post.id} />
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Title</span>
                      <input
                        name="title"
                        defaultValue={post.title}
                        required
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Slug</span>
                      <input
                        name="slug"
                        defaultValue={post.slug}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">
                        Thumbnail URL
                      </span>
                      <input
                        name="thumbnail"
                        defaultValue={post.thumbnail ?? ""}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-medium text-slate-200">Author</span>
                        <select
                          name="authorId"
                          defaultValue={post.authorId}
                          required
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                        >
                          <option value="">Select author</option>
                          {authors.map((author) => (
                            <option key={author.id} value={author.id}>
                              {author.name} ({author.email})
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-medium text-slate-200">
                          Category
                        </span>
                        <select
                          name="categoryId"
                          defaultValue={post.categoryId ?? ""}
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                        >
                          <option value="">Uncategorized</option>
                          {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                    {tags.length > 0 && (
                      <fieldset className="space-y-2">
                        <span className="font-medium text-slate-200">Tags</span>
                        <div className="flex flex-wrap gap-2">
                          {tags.map((tag) => (
                            <label
                              key={tag.id}
                              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/40 px-3 py-1 text-xs text-slate-200"
                            >
                              <input
                                type="checkbox"
                                name="tagIds"
                                value={tag.id}
                                defaultChecked={post.tagIds.includes(tag.id)}
                                className="size-3 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                              />
                              <span>#{tag.name}</span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    )}
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Content</span>
                      <textarea
                        name="content"
                        defaultValue={post.content}
                        rows={8}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <label className="flex items-center gap-2 text-sm text-slate-300">
                        <input
                          type="checkbox"
                          name="isPublished"
                          defaultChecked={post.isPublished}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                        <span>Post is published</span>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-medium text-slate-200">
                          Publish date
                        </span>
                        <input
                          type="datetime-local"
                          name="publishedAt"
                          defaultValue={formatDateTimeLocal(post.publishedAt)}
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      Save changes
                    </button>
                  </form>
                  <form
                    action={deletePostAction}
                    className="mt-3 flex justify-end"
                  >
                    <input type="hidden" name="id" value={post.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-full border border-rose-400/60 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:border-rose-300 hover:text-white"
                    >
                      Delete
                    </button>
                  </form>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

