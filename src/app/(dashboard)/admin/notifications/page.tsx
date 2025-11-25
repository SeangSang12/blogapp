import { revalidatePath } from "next/cache";

import {
  createNotification,
  deleteNotification,
  getNotificationsSummary,
  updateNotification,
} from "@/lib/admin/notifications";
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

import { NotificationsDataTable } from "./notifications-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

async function createNotificationAction(formData: FormData) {
  "use server";

  const userId = formData.get("userId");
  const type = formData.get("type");
  const data = formData.get("data");
  const isRead = formData.get("isRead") === "true";

  if (typeof userId !== "string") {
    throw new Error("User ID is required");
  }

  if (typeof type !== "string") {
    throw new Error("Type is required");
  }

  await createNotification({
    userId,
    type,
    data: data ? JSON.parse(data as string) : undefined,
    isRead,
  });

  revalidatePath("/admin/notifications");
  revalidatePath("/admin");
}

async function updateNotificationAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const type = formData.get("type");
  const isRead = formData.get("isRead");

  if (typeof id !== "string") {
    throw new Error("Notification ID is required");
  }

  await updateNotification({
    id,
    type: typeof type === "string" ? type : null,
    isRead: isRead === "true" ? true : isRead === "false" ? false : undefined,
  });

  revalidatePath("/admin/notifications");
  revalidatePath("/admin");
}

async function deleteNotificationAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Notification ID is required");
  }

  await deleteNotification(id);

  revalidatePath("/admin/notifications");
  revalidatePath("/admin");
}

export default async function AdminNotificationsPage() {
  const notifications = await getNotificationsSummary();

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
              <BreadcrumbPage>Notifications</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Notification management</h1>
          <p className="text-sm text-slate-400">
            Manage user notifications and their read status.
          </p>
        </div>

        <NotificationsDataTable
          notifications={notifications}
          createNotificationAction={createNotificationAction}
          updateNotificationAction={updateNotificationAction}
          deleteNotificationAction={deleteNotificationAction}
        />
      </div>
    </div>
  );
}

