import { revalidatePath } from "next/cache";

import {
  AdminSessionSummary,
  UserOption,
  createAdminSession,
  deleteAdminSession,
  getAdminSessionsSummary,
  getUserOptions,
  updateAdminSession,
} from "@/lib/admin/admin-sessions";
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

import { AdminSessionsDataTable } from "./admin-sessions-data-table";

export const dynamic = "force-dynamic";

async function createAdminSessionAction(formData: FormData) {
  "use server";

  const userId = formData.get("userId");
  const ipAddress = formData.get("ipAddress");
  const userAgent = formData.get("userAgent");
  const expiresAt = formData.get("expiresAt");

  if (typeof userId !== "string") {
    throw new Error("User is required");
  }

  if (typeof expiresAt !== "string" || !expiresAt) {
    throw new Error("Expires at is required");
  }

  await createAdminSession({
    userId,
    ipAddress: typeof ipAddress === "string" ? ipAddress : null,
    userAgent: typeof userAgent === "string" ? userAgent : null,
    expiresAt: new Date(expiresAt),
  });

  revalidatePath("/admin/admin-sessions");
  revalidatePath("/admin");
}

async function updateAdminSessionAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const ipAddress = formData.get("ipAddress");
  const userAgent = formData.get("userAgent");
  const expiresAt = formData.get("expiresAt");
  const revokedAt = formData.get("revokedAt");

  if (typeof id !== "string") {
    throw new Error("Session ID is required");
  }

  await updateAdminSession({
    id,
    ipAddress: typeof ipAddress === "string" ? ipAddress : undefined,
    userAgent: typeof userAgent === "string" ? userAgent : undefined,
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

  revalidatePath("/admin/admin-sessions");
  revalidatePath("/admin");
}

async function deleteAdminSessionAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Session ID is required");
  }

  await deleteAdminSession(id);

  revalidatePath("/admin/admin-sessions");
  revalidatePath("/admin");
}

async function getPageData(): Promise<{
  adminSessions: AdminSessionSummary[];
  users: UserOption[];
}> {
  const [adminSessions, users] = await Promise.all([
    getAdminSessionsSummary(),
    getUserOptions(),
  ]);

  return { adminSessions, users };
}

export default async function AdminSessionsPage() {
  const { adminSessions, users } = await getPageData();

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
              <BreadcrumbPage>Admin Sessions</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            Admin Session management
          </h1>
          <p className="text-sm text-slate-400">
            Manage admin sessions, view active sessions, or revoke access.
          </p>
        </div>

        <AdminSessionsDataTable
          adminSessions={adminSessions}
          users={users}
          createAdminSessionAction={createAdminSessionAction}
          updateAdminSessionAction={updateAdminSessionAction}
          deleteAdminSessionAction={deleteAdminSessionAction}
        />
      </div>
    </div>
  );
}

