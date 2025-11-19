import { revalidatePath } from "next/cache";

import {
  PermissionOption,
  RoleOption,
  RolePermissionSummary,
  createRolePermission,
  deleteRolePermission,
  getPermissionOptions,
  getRoleOptions,
  getRolePermissionsSummary,
} from "@/lib/admin/role-permissions";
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

import { RolePermissionsDataTable } from "./role-permissions-data-table";

export const dynamic = "force-dynamic";

async function createRolePermissionAction(formData: FormData) {
  "use server";

  const roleId = formData.get("roleId");
  const permissionId = formData.get("permissionId");

  if (typeof roleId !== "string") {
    throw new Error("Role is required");
  }

  if (typeof permissionId !== "string") {
    throw new Error("Permission is required");
  }

  await createRolePermission({
    roleId,
    permissionId,
  });

  revalidatePath("/admin/role-permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin/permissions");
  revalidatePath("/admin");
}

async function deleteRolePermissionAction(formData: FormData) {
  "use server";

  const roleId = formData.get("roleId");
  const permissionId = formData.get("permissionId");

  if (typeof roleId !== "string") {
    throw new Error("Role ID is required");
  }

  if (typeof permissionId !== "string") {
    throw new Error("Permission ID is required");
  }

  await deleteRolePermission({
    roleId,
    permissionId,
  });

  revalidatePath("/admin/role-permissions");
  revalidatePath("/admin/roles");
  revalidatePath("/admin/permissions");
  revalidatePath("/admin");
}

async function getPageData(): Promise<{
  rolePermissions: RolePermissionSummary[];
  roles: RoleOption[];
  permissions: PermissionOption[];
}> {
  const [rolePermissions, roles, permissions] = await Promise.all([
    getRolePermissionsSummary(),
    getRoleOptions(),
    getPermissionOptions(),
  ]);

  return { rolePermissions, roles, permissions };
}

export default async function AdminRolePermissionsPage() {
  const { rolePermissions, roles, permissions } = await getPageData();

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
              <BreadcrumbPage>Role Permissions</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">
            Role Permission management
          </h1>
          <p className="text-sm text-slate-400">
            Assign permissions to roles or remove existing assignments.
          </p>
        </div>

        <RolePermissionsDataTable
          rolePermissions={rolePermissions}
          roles={roles}
          permissions={permissions}
          createRolePermissionAction={createRolePermissionAction}
          deleteRolePermissionAction={deleteRolePermissionAction}
        />
      </div>
    </div>
  );
}

