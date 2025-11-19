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
  RoleOption,
  UserAdminSummary,
  createUser,
  deleteUser,
  getAdminUsers,
  getRoleOptions,
  updateUser,
} from "@/lib/admin/users";

import { UsersDataTable } from "./users-data-table";

export const dynamic = "force-dynamic";

async function createUserAction(formData: FormData) {
  "use server";

  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");
  const avatar = formData.get("avatar");
  const bio = formData.get("bio");
  const roleId = formData.get("roleId");

  if (typeof name !== "string" || !name.trim()) {
    throw new Error("Name is required");
  }

  if (typeof email !== "string" || !email.trim()) {
    throw new Error("Email is required");
  }

  if (typeof password !== "string" || !password.trim()) {
    throw new Error("Password is required");
  }

  await createUser({
    name,
    email,
    password,
    avatar: typeof avatar === "string" ? avatar : null,
    bio: typeof bio === "string" ? bio : null,
    roleId: typeof roleId === "string" && roleId ? roleId : null,
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function updateUserAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");
  const avatar = formData.get("avatar");
  const bio = formData.get("bio");
  const roleId = formData.get("roleId");

  if (typeof id !== "string") {
    throw new Error("User id is required");
  }

  await updateUser({
    id,
    name: typeof name === "string" ? name : undefined,
    email: typeof email === "string" ? email : undefined,
    password: typeof password === "string" ? password : undefined,
    avatar: typeof avatar === "string" ? avatar : undefined,
    bio: typeof bio === "string" ? bio : undefined,
    roleId: typeof roleId === "string" ? roleId : undefined,
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

async function deleteUserAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("User id is required");
  }

  await deleteUser(id);

  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

type AdminUsersPageData = {
  users: UserAdminSummary[];
  roles: RoleOption[];
};

async function getPageData(): Promise<AdminUsersPageData> {
  const [users, roles] = await Promise.all([
    getAdminUsers(),
    getRoleOptions(),
  ]);

  return {
    users,
    roles,
  };
}

export default async function AdminUsersPage() {
  const { users, roles } = await getPageData();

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
              <BreadcrumbPage>Users</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">User management</h1>
          <p className="text-sm text-slate-400">
            Invite new team members, adjust roles, or remove access.
          </p>
        </div>

        <UsersDataTable
          users={users}
          roles={roles}
          createUserAction={createUserAction}
          updateUserAction={updateUserAction}
          deleteUserAction={deleteUserAction}
        />
      </div>
    </div>
  );
}

