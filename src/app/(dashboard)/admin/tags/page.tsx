import { revalidatePath } from "next/cache";

import {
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

import { TagsDataTable } from "./tags-data-table";

export const dynamic = "force-dynamic";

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

        <TagsDataTable
          tags={tags}
          createTagAction={createTagAction}
          updateTagAction={updateTagAction}
          deleteTagAction={deleteTagAction}
        />
      </div>
    </div>
  );
}

