import { revalidatePath } from "next/cache";

import {
  TagSummary,
  createTag,
  deleteTag,
  getTagsSummary,
  updateTag,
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

async function createTagAction(formData: FormData) {
  "use server";

  const name = formData.get("name");
  const slug = formData.get("slug");

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Tag name is required");
  }

  await createTag({
    name,
    slug: typeof slug === "string" ? slug : null,
  });

  revalidatePath("/admin/tags");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tag");
}

async function updateTagAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const name = formData.get("name");
  const slug = formData.get("slug");

  if (typeof id !== "string") {
    throw new Error("Tag id is required");
  }

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Tag name is required");
  }

  await updateTag({
    id,
    name,
    slug: typeof slug === "string" ? slug : null,
  });

  revalidatePath("/admin/tags");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tag");
}

async function deleteTagAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Tag id is required");
  }

  await deleteTag(id);

  revalidatePath("/admin/tags");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/tag");
}

export default async function AdminTagsPage() {
  const tags = await getTagsSummary();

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
              <BreadcrumbPage>Tags</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Tag management</h1>
          <p className="text-sm text-slate-400">
            Organize topics across posts and keep slugs clean for the frontend.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.6fr_2.4fr]">
          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Create tag</h2>
            <p className="mt-1 text-sm text-slate-400">
              Add a new tag to categorize blog content.
            </p>
            <form action={createTagAction} className="mt-4 space-y-4 text-sm">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Name</span>
                <input
                  name="name"
                  required
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="Productivity"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Slug</span>
                <input
                  name="slug"
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="productivity"
                />
                <span className="text-xs text-slate-500">
                  Leave empty to generate from the name.
                </span>
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-400"
              >
                Create tag
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Manage tags</h2>
            <p className="mt-1 text-sm text-slate-400">
              Update tag names or remove unused topics. Connected posts will be
              updated automatically.
            </p>
            <div className="mt-4 space-y-6">
              {tags.length === 0 && (
                <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-400">
                  No tags have been created yet.
                </p>
              )}
              {tags.map((tag) => (
                <article
                  key={tag.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"
                >
                  <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        #{tag.slug}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Assigned to{" "}
                        <span className="font-medium text-slate-200">
                          {tag.blogCount}
                        </span>{" "}
                        {tag.blogCount === 1 ? "post" : "posts"}
                      </p>
                    </div>
                  </header>
                  <form
                    action={updateTagAction}
                    className="mt-4 space-y-3 text-sm text-slate-200"
                  >
                    <input type="hidden" name="id" value={tag.id} />
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Name</span>
                      <input
                        name="name"
                        defaultValue={tag.name}
                        required
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Slug</span>
                      <input
                        name="slug"
                        defaultValue={tag.slug}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        Save changes
                      </button>
                      <button
                        type="submit"
                        formAction={deleteTagAction}
                        className="inline-flex items-center justify-center rounded-full border border-rose-400/60 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:border-rose-300 hover:text-white"
                      >
                        Delete
                      </button>
                    </div>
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

