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

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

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

        <div className="grid gap-6 xl:grid-cols-[1.6fr_2.4fr]">
          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Create user</h2>
            <p className="mt-1 text-sm text-slate-400">
              Set up a new account with role and optional profile details.
            </p>
            <form action={createUserAction} className="mt-4 space-y-4 text-sm">
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Name</span>
                <input
                  name="name"
                  required
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="Jane Doe"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Email</span>
                <input
                  type="email"
                  name="email"
                  required
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="jane@example.com"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Password</span>
                <input
                  type="password"
                  name="password"
                  required
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="••••••••"
                />
              </label>
              <div className="grid gap-4 lg:grid-cols-2">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Role</span>
                  <select
                    name="roleId"
                    className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Default role</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Avatar URL</span>
                  <input
                    name="avatar"
                    className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                    placeholder="https://images.example.com/avatar.jpg"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-medium text-slate-200">Bio</span>
                <textarea
                  name="bio"
                  rows={4}
                  className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  placeholder="Short introduction"
                />
              </label>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-400"
              >
                Create user
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6">
            <h2 className="text-lg font-semibold text-white">Manage users</h2>
            <p className="mt-1 text-sm text-slate-400">
              Update profile details, change roles, reset passwords, or remove accounts.
            </p>
            <div className="mt-4 space-y-6">
              {users.length === 0 && (
                <p className="rounded-2xl border border-dashed border-white/10 px-4 py-6 text-center text-sm text-slate-400">
                  No users found.
                </p>
              )}
              {users.map((user) => (
                <article
                  key={user.id}
                  className="rounded-2xl border border-white/10 bg-slate-950/30 p-4"
                >
                  <header className="space-y-1">
                    <h3 className="text-lg font-semibold text-white">
                      {user.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Last updated{" "}
                      <span className="font-medium text-slate-200">
                        {formatDate(user.updatedAt)}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500">
                      Role: {user.roleName ?? "Default"} · Created{" "}
                      {formatDate(user.createdAt)}
                    </p>
                  </header>

                  <form
                    action={updateUserAction}
                    className="mt-4 space-y-4 text-sm text-slate-200"
                  >
                    <input type="hidden" name="id" value={user.id} />
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Name</span>
                      <input
                        name="name"
                        defaultValue={user.name}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Email</span>
                      <input
                        type="email"
                        name="email"
                        defaultValue={user.email}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">
                        Reset password
                      </span>
                      <input
                        type="password"
                        name="password"
                        placeholder="Leave blank to keep current"
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <div className="grid gap-4 lg:grid-cols-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-medium text-slate-200">Role</span>
                        <select
                          name="roleId"
                          defaultValue={user.roleId ?? ""}
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white focus:border-teal-400 focus:outline-none"
                        >
                          <option value="">Default role</option>
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-medium text-slate-200">
                          Avatar URL
                        </span>
                        <input
                          name="avatar"
                          defaultValue={user.avatar ?? ""}
                          className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                        />
                      </label>
                    </div>
                    <label className="flex flex-col gap-1">
                      <span className="font-medium text-slate-200">Bio</span>
                      <textarea
                        name="bio"
                        defaultValue={user.bio ?? ""}
                        rows={4}
                        className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                      />
                    </label>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                    >
                      Save changes
                    </button>
                  </form>
                  <form
                    action={deleteUserAction}
                    className="mt-3 flex justify-end"
                  >
                    <input type="hidden" name="id" value={user.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-full border border-rose-400/60 px-4 py-2 text-sm font-semibold text-rose-200 transition hover:border-rose-300 hover:text-white"
                    >
                      Delete
                    </button>
                  </form>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

