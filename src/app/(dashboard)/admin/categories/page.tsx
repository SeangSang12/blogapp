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

import { CategoriesDataTable } from "./categories-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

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

        <CategoriesDataTable
          categories={categories}
          createCategoryAction={createCategoryAction}
          updateCategoryAction={updateCategoryAction}
          deleteCategoryAction={deleteCategoryAction}
        />
      </div>
    </div>
  );
}

