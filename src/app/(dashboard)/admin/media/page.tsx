import { revalidatePath } from "next/cache";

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
import {
  BlogOption,
  MediaSummary,
  createMedia,
  deleteMedia,
  getBlogOptions,
  getMediaItems,
  updateMedia,
} from "@/lib/admin/media";

import { MediaDataTable } from "./media-data-table";

export const dynamic = "force-dynamic";

async function createMediaAction(formData: FormData) {
  "use server";

  const blogId = formData.get("blogId");
  const filePath = formData.get("filePath");
  const fileType = formData.get("fileType");

  if (typeof blogId !== "string" || !blogId.trim()) {
    throw new Error("Blog is required");
  }

  if (typeof filePath !== "string" || !filePath.trim()) {
    throw new Error("File path is required");
  }

  await createMedia({
    blogId,
    filePath,
    fileType:
      typeof fileType === "string" && fileType ? (fileType as any) : undefined,
  });

  revalidatePath("/admin/media");
  revalidatePath("/admin");
  revalidatePath("/blog");
}

async function updateMediaAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const blogId = formData.get("blogId");
  const filePath = formData.get("filePath");
  const fileType = formData.get("fileType");

  if (typeof id !== "string") {
    throw new Error("Media id is required");
  }

  await updateMedia({
    id,
    blogId: typeof blogId === "string" ? blogId : undefined,
    filePath: typeof filePath === "string" ? filePath : undefined,
    fileType:
      typeof fileType === "string" && fileType.length > 0
        ? (fileType as any)
        : undefined,
  });

  revalidatePath("/admin/media");
  revalidatePath("/admin");
  revalidatePath("/blog");
}

async function deleteMediaAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Media id is required");
  }

  await deleteMedia(id);

  revalidatePath("/admin/media");
  revalidatePath("/admin");
  revalidatePath("/blog");
}

async function getPageData(): Promise<{
  mediaItems: MediaSummary[];
  blogs: BlogOption[];
}> {
  const [mediaItems, blogs] = await Promise.all([
    getMediaItems(),
    getBlogOptions(),
  ]);

  return { mediaItems, blogs };
}

export default async function AdminMediaPage() {
  const { mediaItems, blogs } = await getPageData();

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
              <BreadcrumbPage>Media</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Media library</h1>
          <p className="text-sm text-slate-400">
            Upload new assets, update metadata, or clean up unused files.
          </p>
        </div>

        <MediaDataTable
          mediaItems={mediaItems}
          blogs={blogs}
          createMediaAction={createMediaAction}
          updateMediaAction={updateMediaAction}
          deleteMediaAction={deleteMediaAction}
        />
      </div>
    </div>
  );
}


