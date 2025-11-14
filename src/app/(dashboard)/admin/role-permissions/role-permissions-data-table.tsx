'use client';

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Columns3,
  ExternalLink,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import type {
  PermissionOption,
  RoleOption,
  RolePermissionSummary,
} from "@/lib/admin/role-permissions";

import { Button } from "@/components/shared/ui/button";
import { Input } from "@/components/shared/ui/input";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shared/ui/dropdown-menu";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shared/ui/sheet";

type ServerAction = (formData: FormData) => void | Promise<void>;

type RolePermissionsDataTableProps = {
  rolePermissions: RolePermissionSummary[];
  roles: RoleOption[];
  permissions: PermissionOption[];
  createRolePermissionAction: ServerAction;
  deleteRolePermissionAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "role", label: "Role" },
  { id: "permission", label: "Permission" },
  { id: "assignedAt", label: "Assigned At" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

function formatDisplayDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function RolePermissionsDataTable({
  rolePermissions,
  roles,
  permissions,
  createRolePermissionAction,
  deleteRolePermissionAction,
}: RolePermissionsDataTableProps) {
  const [query, setQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnId, boolean>>(
    () =>
      COLUMN_OPTIONS.reduce(
        (acc, column) => ({ ...acc, [column.id]: true }),
        {} as Record<ColumnId, boolean>,
      ),
  );
  const [sortConfig, setSortConfig] = useState<{
    key: "assignedAt";
    direction: "asc" | "desc";
  }>({
    key: "assignedAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [activeRolePermission, setActiveRolePermission] = useState<RolePermissionSummary | null>(
    null,
  );

  const queryValue = query.trim().toLowerCase();
  const filteredRolePermissions = useMemo(() => {
    if (!queryValue) return rolePermissions;
    return rolePermissions.filter((rp) => {
      const haystack = [
        rp.roleName ?? "",
        rp.permissionName ?? "",
        rp.roleId,
        rp.permissionId,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [rolePermissions, queryValue]);

  const sortedRolePermissions = useMemo(() => {
    const result = [...filteredRolePermissions];
    result.sort((a, b) => {
      const aDate = new Date(a.assignedAt).getTime();
      const bDate = new Date(b.assignedAt).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredRolePermissions, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedRolePermissions.length > 0 &&
    selectedRows.size > 0 &&
    sortedRolePermissions.every(
      (rp) => selectedRows.has(`${rp.roleId}-${rp.permissionId}`),
    );

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(
        new Set(
          sortedRolePermissions.map((rp) => `${rp.roleId}-${rp.permissionId}`),
        ),
      );
    } else {
      setSelectedRows(new Set());
    }
  }

  function toggleRow(roleId: string, permissionId: string) {
    const key = `${roleId}-${permissionId}`;
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  function toggleColumn(columnId: ColumnId) {
    setVisibleColumns((prev) => ({
      ...prev,
      [columnId]: !prev[columnId],
    }));
  }

  function handleSort() {
    setSortConfig((prev) => ({
      key: "assignedAt",
      direction: prev.direction === "asc" ? "desc" : "asc",
    }));
  }

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-1 items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Filter role permissions..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="bg-slate-950/40 pl-10 text-slate-200 placeholder:text-slate-500"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="border-white/10 bg-slate-950/40 text-slate-200 hover:bg-slate-900/70"
              >
                <Columns3 className="size-4" />
                Columns
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={8}
              className="w-56 border-white/10 bg-slate-900/95 p-1 shadow-lg backdrop-blur transition data-[side=top]:origin-bottom data-[side=bottom]:origin-top"
            >
              <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
                Toggle columns
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              {COLUMN_OPTIONS.map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={visibleColumns[column.id]}
                  onCheckedChange={() => toggleColumn(column.id)}
                  className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white data-[checked=true]:text-teal-300"
                >
                  {column.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Sheet open={isCreateOpen} onOpenChange={setCreateOpen}>
          <SheetTrigger asChild>
            <Button className="bg-teal-500 text-white hover:bg-teal-400">
              <Plus className="size-4" />
              New Role Permission
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create role permission</SheetTitle>
              <SheetDescription>
                Assign a permission to a role.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createRolePermissionAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Role</span>
                  <select
                    name="roleId"
                    required
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Select role</option>
                    {roles.map((role) => (
                      <option key={role.id} value={role.id}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Permission</span>
                  <select
                    name="permissionId"
                    required
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Select permission</option>
                    {permissions.map((permission) => (
                      <option key={permission.id} value={permission.id}>
                        {permission.name}
                      </option>
                    ))}
                  </select>
                </label>
                <SheetFooter className="px-0">
                  <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
                    <SheetClose asChild>
                      <Button variant="ghost" type="button" className="w-full sm:w-auto">
                        Cancel
                      </Button>
                    </SheetClose>
                    <Button
                      type="submit"
                      className="w-full bg-teal-500 text-white hover:bg-teal-400 sm:w-auto"
                    >
                      Create role permission
                    </Button>
                  </div>
                </SheetFooter>
              </form>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10 text-left text-sm text-slate-200">
            <thead className="bg-slate-950/60 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-4 py-3">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={(event) => toggleSelectAll(event.target.checked)}
                      aria-label="Select all"
                      className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                    />
                  </label>
                </th>
                {visibleColumns.role && (
                  <th className="px-4 py-3 font-medium text-slate-300">Role</th>
                )}
                {visibleColumns.permission && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    Permission
                  </th>
                )}
                {visibleColumns.assignedAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={handleSort}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Assigned At
                      <ArrowUpDown className="size-4 opacity-60" />
                    </button>
                  </th>
                )}
                <th className="px-4 py-3 font-medium text-right text-slate-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {sortedRolePermissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No role permissions match your filters.
                  </td>
                </tr>
              ) : (
                sortedRolePermissions.map((rp) => {
                  const key = `${rp.roleId}-${rp.permissionId}`;
                  const isSelected = selectedRows.has(key);
                  return (
                    <tr
                      key={key}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(rp.roleId, rp.permissionId)}
                          aria-label={`Select ${rp.roleName} - ${rp.permissionName}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.role && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">{rp.roleName ?? "—"}</p>
                            <p className="text-xs text-slate-500">#{rp.roleId}</p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.permission && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">
                              {rp.permissionName ?? "—"}
                            </p>
                            <p className="text-xs text-slate-500">#{rp.permissionId}</p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.assignedAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(rp.assignedAt)}
                        </td>
                      )}
                      <td className="px-4 py-4 align-middle">
                        <div className="flex justify-end">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                className="text-slate-300 hover:bg-white/10"
                                aria-label={`Actions for ${rp.roleName} - ${rp.permissionName}`}
                              >
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              sideOffset={6}
                              className="w-44 border-white/10 bg-slate-900/95 p-1 shadow-lg backdrop-blur transition data-[side=top]:origin-bottom data-[side=bottom]:origin-top"
                            >
                              <DropdownMenuLabel className="text-xs text-slate-400">
                                Manage role permission
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveRolePermission(rp);
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white"
                              >
                                <ExternalLink className="size-4 text-slate-400" />
                                <span>View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  const form = document.getElementById(
                                    `delete-role-permission-${key}`,
                                  ) as HTMLFormElement | null;
                                  form?.requestSubmit();
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-rose-300 hover:bg-rose-500/10 focus:bg-rose-500/10 focus:text-rose-200"
                              >
                                <Trash2 className="size-4" />
                                <span>Delete</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <form
                            id={`delete-role-permission-${key}`}
                            action={deleteRolePermissionAction}
                            className="hidden"
                          >
                            <input type="hidden" name="roleId" value={rp.roleId} />
                            <input
                              type="hidden"
                              name="permissionId"
                              value={rp.permissionId}
                            />
                          </form>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
        <p>
          {selectedCount} of {sortedRolePermissions.length} row(s) selected.
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="border border-transparent text-slate-400"
            disabled
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="border border-transparent text-slate-400"
            disabled
          >
            Next
          </Button>
        </div>
      </div>

      <Sheet
        open={Boolean(activeRolePermission)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveRolePermission(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>View role permission</SheetTitle>
            <SheetDescription>
              Review role permission assignment details.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {activeRolePermission && (
              <div className="space-y-4 text-sm">
                <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">Role</span>
                  <div className="mt-1 text-sm text-slate-200">
                    {activeRolePermission.roleName ?? "—"} (ID: {activeRolePermission.roleId})
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">Permission</span>
                  <div className="mt-1 text-sm text-slate-200">
                    {activeRolePermission.permissionName ?? "—"} (ID:{' '}
                    {activeRolePermission.permissionId})
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">Assigned At</span>
                  <div className="mt-1 text-sm text-slate-200">
                    {formatDisplayDate(activeRolePermission.assignedAt)}
                  </div>
                </div>
                <div className="pt-4">
                  <SheetClose asChild>
                    <Button variant="ghost" type="button" className="w-full sm:w-auto">
                      Close
                    </Button>
                  </SheetClose>
                </div>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}

