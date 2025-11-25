import { revalidatePath } from "next/cache";

import {
  createAuditLog,
  deleteAuditLog,
  getAuditLogsSummary,
} from "@/lib/admin/audit-logs";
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

import { AuditLogsDataTable } from "./audit-logs-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

async function createAuditLogAction(formData: FormData) {
  "use server";

  const actorId = formData.get("actorId");
  const action = formData.get("action");
  const resourceType = formData.get("resourceType");
  const resourceId = formData.get("resourceId");
  const metadata = formData.get("metadata");
  const ipAddress = formData.get("ipAddress");

  if (typeof action !== "string") {
    throw new Error("Action is required");
  }

  if (typeof resourceType !== "string") {
    throw new Error("Resource type is required");
  }

  await createAuditLog({
    actorId: typeof actorId === "string" ? actorId : null,
    action,
    resourceType,
    resourceId: typeof resourceId === "string" ? resourceId : null,
    metadata: metadata ? JSON.parse(metadata as string) : undefined,
    ipAddress: typeof ipAddress === "string" ? ipAddress : null,
  });

  revalidatePath("/admin/audit-logs");
  revalidatePath("/admin");
}

async function deleteAuditLogAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Audit log ID is required");
  }

  await deleteAuditLog(id);

  revalidatePath("/admin/audit-logs");
  revalidatePath("/admin");
}

export default async function AdminAuditLogsPage() {
  const auditLogs = await getAuditLogsSummary();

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
              <BreadcrumbPage>Audit Logs</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Audit Log management</h1>
          <p className="text-sm text-slate-400">
            View and manage audit logs for administrative actions.
          </p>
        </div>

        <AuditLogsDataTable
          auditLogs={auditLogs}
          createAuditLogAction={createAuditLogAction}
          deleteAuditLogAction={deleteAuditLogAction}
        />
      </div>
    </div>
  );
}

