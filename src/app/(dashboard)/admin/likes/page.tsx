import { revalidatePath } from "next/cache";

import {
  createLike,
  deleteLike,
  getLikesSummary,
} from "@/lib/admin/likes";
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

import { LikesDataTable } from "./likes-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

async function createLikeAction(formData: FormData) {
  "use server";

  const userId = formData.get("userId");
  const blogId = formData.get("blogId");
  const commentId = formData.get("commentId");

  if (typeof userId !== "string") {
    throw new Error("User ID is required");
  }

  await createLike({
    userId,
    blogId: typeof blogId === "string" ? blogId : null,
    commentId: typeof commentId === "string" ? commentId : null,
  });

  revalidatePath("/admin/likes");
  revalidatePath("/admin");
}

async function deleteLikeAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Like ID is required");
  }

  await deleteLike(id);

  revalidatePath("/admin/likes");
  revalidatePath("/admin");
}

export default async function AdminLikesPage() {
  const likes = await getLikesSummary();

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
              <BreadcrumbPage>Likes</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Like management</h1>
          <p className="text-sm text-slate-400">
            View and manage likes on blog posts and comments.
          </p>
        </div>

        <LikesDataTable
          likes={likes}
          createLikeAction={createLikeAction}
          deleteLikeAction={deleteLikeAction}
        />
      </div>
    </div>
  );
}

