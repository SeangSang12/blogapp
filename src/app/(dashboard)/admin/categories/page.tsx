import { revalidatePath } from "next/cache";

import {
  createCategory,
  deleteCategory,
  getCategoriesSummary,
  updateCategory,
} from "@/lib/admin/categories";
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

export const revalidate = 30;

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

async function createCategoryAction(formData: FormData) {
  "use server";

  const name = formData.get("name");
  const slug = formData.get("slug");
  const description = formData.get("description");

  if (typeof name !== "string") {
    throw new Error("Name is required");
  }

  await createCategory({
    name,
    slug: typeof slug === "string" ? slug : null,
    description: typeof description === "string" ? description : null,
  });

  revalidatePath("/admin/categories");
  revalidatePath("/admin");
}

async function updateCategoryAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const name = formData.get("name");
  const slug = formData.get("slug");
  const description = formData.get("description");

  if (typeof id !== "string") {
    throw new Error("Category id is required");
  }

  if (typeof name !== "string") {
    throw new Error("Name is required");
  }

  await updateCategory({
    id,
    name,
    slug: typeof slug === "string" ? slug : null,
    description: typeof description === "string" ? description : null,
  });

  revalidatePath("/admin/categories");
  revalidatePath("/admin");
}

async function deleteCategoryAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Category id is required");
  }

  await deleteCategory(id);

  revalidatePath("/admin/categories");
  revalidatePath("/admin");
}

export default async function AdminCategoriesPage() {
  const categories = await getCategoriesSummary();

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
              <BreadcrumbPage>Categories</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            Category management
          </h1>
          <p className="text-sm text-slate-400">
            Create, edit, and archive content categories used across the site.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Create category</h2>
            <p className="mt-1 text-sm text-slate-400">
              Provide a name, optional slug, and description to publish a new
              category.
            </p>
            <form action={createCategoryAction} className="mt-4 space-y-4 text-sm">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Name</span>
                <input
                  name="name"
                  required
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="Product updates"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Slug</span>
                <input
                  name="slug"
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="product-updates"
                />
                <span className="text-xs text-slate-500">
                  Leave empty to auto-generate from the name.
                </span>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Description</span>
                <textarea
                  name="description"
                  rows={3}
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="Summaries about the latest product improvements."
                />
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-400"
              >
                Create category
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Manage categories</h2>
            <p className="mt-1 text-sm text-slate-400">
              Edit details or remove categories. All related blog associations will
              be preserved.
            </p>
            <div className="mt-4 space-y-6">
              {categories.length === 0 && (
                <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-400">
                  No categories have been created yet.
                </p>
              )}
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"
                >
                  <form
                    action={updateCategoryAction}
                    className="space-y-3 text-sm text-slate-200"
                  >
                    <input type="hidden" name="id" value={category.id} />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h3 className="text-base font-semibold text-white">
                        {category.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Last updated{" "}
                        <span className="font-medium text-slate-200">
                          {formatDate(category.lastUpdated)}
                        </span>
                      </p>
                    </div>
                    <div className="grid gap-3 lg:grid-cols-2">
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                          Name
                        </span>
                        <input
                          name="name"
                          defaultValue={category.name}
                          required
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                          Slug
                        </span>
                        <input
                          name="slug"
                          defaultValue={category.slug}
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Description
                      </span>
                      <textarea
                        name="description"
                        defaultValue={category.description ?? ""}
                        rows={3}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-slate-400">
                        Blogs linked:{" "}
                        <span className="font-semibold text-slate-200">
                          {category.blogCount}
                        </span>
                      </div>
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                      >
                        Save changes
                      </button>
                    </div>
                  </form>
                  <form
                    action={deleteCategoryAction}
                    className="mt-3 flex justify-end"
                  >
                    <input type="hidden" name="id" value={category.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-full border border-rose-400/60 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:border-rose-300 hover:text-white"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

