import { revalidatePath } from "next/cache";

import {
  createDraft,
  deleteDraft,
  getDraftsSummary,
  updateDraft,
} from "@/lib/admin/drafts";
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

import { DraftsDataTable } from "./drafts-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

async function createDraftAction(formData: FormData) {
  "use server";

  const userId = formData.get("userId");
  const title = formData.get("title");
  const content = formData.get("content");
  const thumbnail = formData.get("thumbnail");

  if (typeof userId !== "string") {
    throw new Error("User ID is required");
  }

  if (typeof title !== "string") {
    throw new Error("Title is required");
  }

  await createDraft({
    userId,
    title,
    content: typeof content === "string" ? content : null,
    thumbnail: typeof thumbnail === "string" ? thumbnail : null,
  });

  revalidatePath("/admin/drafts");
  revalidatePath("/admin");
}

async function updateDraftAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const title = formData.get("title");
  const content = formData.get("content");
  const thumbnail = formData.get("thumbnail");

  if (typeof id !== "string") {
    throw new Error("Draft ID is required");
  }

  await updateDraft({
    id,
    title: typeof title === "string" ? title : null,
    content: typeof content === "string" ? content : null,
    thumbnail: typeof thumbnail === "string" ? thumbnail : null,
  });

  revalidatePath("/admin/drafts");
  revalidatePath("/admin");
}

async function deleteDraftAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Draft ID is required");
  }

  await deleteDraft(id);

  revalidatePath("/admin/drafts");
  revalidatePath("/admin");
}

export default async function AdminDraftsPage() {
  const drafts = await getDraftsSummary();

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
              <BreadcrumbPage>Drafts</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Draft management</h1>
          <p className="text-sm text-slate-400">
            Manage saved draft posts before they are published.
          </p>
        </div>

        <DraftsDataTable
          drafts={drafts}
          createDraftAction={createDraftAction}
          updateDraftAction={updateDraftAction}
          deleteDraftAction={deleteDraftAction}
        />
      </div>
    </div>
  );
}

