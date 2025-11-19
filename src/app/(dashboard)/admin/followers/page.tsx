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
  createFollower,
  deleteFollower,
  getFollowersSummary,
} from "@/lib/admin/followers";
import { getAdminUsers } from "@/lib/admin/users";

import { FollowersDataTable } from "./followers-data-table";

export const dynamic = "force-dynamic";

async function createFollowerAction(formData: FormData) {
  "use server";

  const followerId = formData.get("followerId");
  const followingId = formData.get("followingId");

  if (typeof followerId !== "string" || followerId.length === 0) {
    throw new Error("Follower is required");
  }

  if (typeof followingId !== "string" || followingId.length === 0) {
    throw new Error("Following is required");
  }

  await createFollower({
    followerId,
    followingId,
  });

  revalidatePath("/admin/followers");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function deleteFollowerAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Follower relationship id is required");
  }

  await deleteFollower(id);

  revalidatePath("/admin/followers");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function getPageData() {
  const [followers, users] = await Promise.all([
    getFollowersSummary(),
    getAdminUsers(),
  ]);

  return { followers, users };
}

export default async function AdminFollowersPage() {
  const { followers, users } = await getPageData();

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
              <BreadcrumbPage>Followers</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            Followers management
          </h1>
          <p className="text-sm text-slate-400">
            Review and administer follower relationships between users.
          </p>
        </div>

        <FollowersDataTable
          followers={followers}
          users={users}
          createFollowerAction={createFollowerAction}
          deleteFollowerAction={deleteFollowerAction}
        />
      </div>
    </div>
  );
}


