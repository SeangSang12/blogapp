import { revalidatePath } from "next/cache";

import {
  createUserSession,
  deleteUserSession,
  getUserSessionsSummary,
  updateUserSession,
} from "@/lib/admin/user-sessions";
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

import { UserSessionsDataTable } from "./user-sessions-data-table";

export const dynamic = "force-dynamic";

async function createUserSessionAction(formData: FormData) {
  "use server";

  const userId = formData.get("userId");
  const expiresAt = formData.get("expiresAt");

  if (typeof userId !== "string") {
    throw new Error("User is required");
  }

  if (typeof expiresAt !== "string" || !expiresAt) {
    throw new Error("Expires at is required");
  }

  await createUserSession({
    userId,
    expiresAt: new Date(expiresAt),
  });

  revalidatePath("/admin/user-sessions");
  revalidatePath("/admin");
}

async function updateUserSessionAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const expiresAt = formData.get("expiresAt");
  const revokedAt = formData.get("revokedAt");

  if (typeof id !== "string") {
    throw new Error("Session ID is required");
  }

  await updateUserSession({
    id,
    expiresAt:
      typeof expiresAt === "string" && expiresAt
        ? new Date(expiresAt)
        : undefined,
    revokedAt:
      typeof revokedAt === "string" && revokedAt
        ? new Date(revokedAt)
        : revokedAt === null
          ? null
          : undefined,
  });

  revalidatePath("/admin/user-sessions");
  revalidatePath("/admin");
}

async function deleteUserSessionAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Session ID is required");
  }

  await deleteUserSession(id);

  revalidatePath("/admin/user-sessions");
  revalidatePath("/admin");
}

export default async function AdminUserSessionsPage() {
  const userSessions = await getUserSessionsSummary();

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
              <BreadcrumbPage>User Sessions</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            User Session management
          </h1>
          <p className="text-sm text-slate-400">
            Manage user sessions, view active sessions, or revoke access.
          </p>
        </div>

        <UserSessionsDataTable
          userSessions={userSessions}
          createUserSessionAction={createUserSessionAction}
          updateUserSessionAction={updateUserSessionAction}
          deleteUserSessionAction={deleteUserSessionAction}
        />
      </div>
    </div>
  );
}

