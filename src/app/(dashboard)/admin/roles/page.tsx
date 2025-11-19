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
  RoleSummary,
  createRole,
  deleteRole,
  getRolesSummary,
  updateRole,
} from "@/lib/admin/roles";

import { RolesDataTable } from "./roles-data-table";

export const dynamic = "force-dynamic";

async function createRoleAction(formData: FormData) {
  "use server";

  const name = formData.get("name");
  const description = formData.get("description");

  if (typeof name !== "string") {
    throw new Error("Role name is required");
  }

  await createRole({
    name,
    description: typeof description === "string" ? description : null,
  });

  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function updateRoleAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const name = formData.get("name");
  const description = formData.get("description");

  if (typeof id !== "string") {
    throw new Error("Role id is required");
  }

  await updateRole({
    id,
    name: typeof name === "string" ? name : undefined,
    description: typeof description === "string" ? description : undefined,
  });

  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function deleteRoleAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Role id is required");
  }

  await deleteRole(id);

  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function getPageData(): Promise<{ roles: RoleSummary[] }> {
  const roles = await getRolesSummary();
  return { roles };
}

export default async function AdminRolesPage() {
  const { roles } = await getPageData();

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
              <BreadcrumbPage>Roles</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Role management</h1>
          <p className="text-sm text-slate-400">
            Define access tiers, update descriptions, or retire unused roles.
          </p>
        </div>

        <RolesDataTable
          roles={roles}
          createRoleAction={createRoleAction}
          updateRoleAction={updateRoleAction}
          deleteRoleAction={deleteRoleAction}
        />
      </div>
    </div>
  );
}


