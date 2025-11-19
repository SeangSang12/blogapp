import { revalidatePath } from "next/cache";

import {
  PermissionSummary,
  createPermission,
  deletePermission,
  getPermissionsSummary,
  updatePermission,
} from "@/lib/admin/permissions";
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

import { PermissionsDataTable } from "./permissions-data-table";

export const dynamic = "force-dynamic";

async function createPermissionAction(formData: FormData) {
  "use server";

  const name = formData.get("name");
  const description = formData.get("description");

  if (typeof name !== "string") {
    throw new Error("Permission name is required");
  }

  await createPermission({
    name,
    description: typeof description === "string" ? description : null,
  });

  revalidatePath("/admin/permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin");
}

async function updatePermissionAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const name = formData.get("name");
  const description = formData.get("description");

  if (typeof id !== "string") {
    throw new Error("Permission id is required");
  }

  await updatePermission({
    id,
    name: typeof name === "string" ? name : undefined,
    description: typeof description === "string" ? description : undefined,
  });

  revalidatePath("/admin/permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin");
}

async function deletePermissionAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Permission id is required");
  }

  await deletePermission(id);

  revalidatePath("/admin/permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin");
}

async function getPageData(): Promise<{ permissions: PermissionSummary[] }> {
  const permissions = await getPermissionsSummary();
  return { permissions };
}

export default async function AdminPermissionsPage() {
  const { permissions } = await getPageData();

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
              <BreadcrumbPage>Permissions</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            Permission management
          </h1>
          <p className="text-sm text-slate-400">
            Create new permissions, update existing ones, or remove unused
            permissions.
          </p>
        </div>

        <PermissionsDataTable
          permissions={permissions}
          createPermissionAction={createPermissionAction}
          updatePermissionAction={updatePermissionAction}
          deletePermissionAction={deletePermissionAction}
        />
      </div>
    </div>
  );
}

