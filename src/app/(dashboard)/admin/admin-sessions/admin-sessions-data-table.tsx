'use client';

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Columns3,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import type { AdminSessionSummary, UserOption } from "@/lib/admin/admin-sessions";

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

type AdminSessionsDataTableProps = {
  adminSessions: AdminSessionSummary[];
  users: UserOption[];
  createAdminSessionAction: ServerAction;
  updateAdminSessionAction: ServerAction;
  deleteAdminSessionAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "status", label: "Status" },
  { id: "user", label: "User" },
  { id: "ipAddress", label: "IP Address" },
  { id: "userAgent", label: "User Agent" },
  { id: "expiresAt", label: "Expires At" },
  { id: "createdAt", label: "Created At" },
  { id: "revokedAt", label: "Revoked At" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

function truncate(value: string | null, max: number) {
  if (!value) return "—";
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

function formatDisplayDate(value: string | null) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDateTimeLocal(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  const pad = (num: number) => num.toString().padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function AdminSessionsDataTable({
  adminSessions,
  users,
  createAdminSessionAction,
  updateAdminSessionAction,
  deleteAdminSessionAction,
}: AdminSessionsDataTableProps) {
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
    key: "createdAt" | "expiresAt";
    direction: "asc" | "desc";
  }>({
    key: "createdAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<{
    session: AdminSessionSummary;
    mode: "view" | "edit";
  } | null>(null);

  const queryValue = query.trim().toLowerCase();
  const filteredSessions = useMemo(() => {
    if (!queryValue) return adminSessions;
    return adminSessions.filter((session) => {
      const haystack = [
        session.userName ?? "",
        session.userEmail ?? "",
        session.ipAddress ?? "",
        session.userAgent ?? "",
        session.id,
        session.userId,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [adminSessions, queryValue]);

  const sortedSessions = useMemo(() => {
    const result = [...filteredSessions];
    result.sort((a, b) => {
      const aDate = new Date(
        sortConfig.key === "createdAt" ? a.createdAt : a.expiresAt,
      ).getTime();
      const bDate = new Date(
        sortConfig.key === "createdAt" ? b.createdAt : b.expiresAt,
      ).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredSessions, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedSessions.length > 0 &&
    selectedRows.size > 0 &&
    sortedSessions.every((session) => selectedRows.has(session.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedSessions.map((session) => session.id)));
    } else {
      setSelectedRows(new Set());
    }
  }

  function toggleRow(id: string) {
    setSelectedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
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

  function handleSort(column: "createdAt" | "expiresAt") {
    setSortConfig((prev) => {
      if (prev.key === column) {
        return {
          key: column,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key: column, direction: "desc" };
    });
  }

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-1 items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Filter sessions..."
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
              New Session
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create admin session</SheetTitle>
              <SheetDescription>
                Create a new admin session for a user.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createAdminSessionAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">User</span>
                  <select
                    name="userId"
                    required
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Select user</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">IP Address</span>
                  <Input
                    name="ipAddress"
                    placeholder="192.168.1.1"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                  <span className="text-xs text-slate-500">
                    Optional IP address (max 45 characters).
                  </span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">User Agent</span>
                  <Input
                    name="userAgent"
                    placeholder="Mozilla/5.0..."
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                  <span className="text-xs text-slate-500">
                    Optional user agent string (max 255 characters).
                  </span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Expires At</span>
                  <input
                    type="datetime-local"
                    name="expiresAt"
                    required
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  />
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
                      Create session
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
                {visibleColumns.status && (
                  <th className="px-4 py-3 font-medium text-slate-300">Status</th>
                )}
                {visibleColumns.user && (
                  <th className="px-4 py-3 font-medium text-slate-300">User</th>
                )}
                {visibleColumns.ipAddress && (
                  <th className="px-4 py-3 font-medium text-slate-300">IP Address</th>
                )}
                {visibleColumns.userAgent && (
                  <th className="px-4 py-3 font-medium text-slate-300">User Agent</th>
                )}
                {visibleColumns.expiresAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("expiresAt")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Expires At
                      <ArrowUpDown className="size-4 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleColumns.createdAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("createdAt")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Created At
                      <ArrowUpDown className="size-4 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleColumns.revokedAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">Revoked At</th>
                )}
                <th className="px-4 py-3 font-medium text-right text-slate-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {sortedSessions.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No sessions match your filters.
                  </td>
                </tr>
              ) : (
                sortedSessions.map((session) => {
                  const isSelected = selectedRows.has(session.id);
                  return (
                    <tr
                      key={session.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(session.id)}
                          aria-label={`Select ${session.userEmail}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.status && (
                        <td className="px-4 py-4 align-middle">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                              session.isActive
                                ? "bg-teal-500/10 text-teal-300"
                                : session.revokedAt
                                  ? "bg-red-500/10 text-red-300"
                                  : "bg-amber-500/10 text-amber-300"
                            }`}
                          >
                            {session.isActive
                              ? "Active"
                              : session.revokedAt
                                ? "Revoked"
                                : "Expired"}
                          </span>
                        </td>
                      )}
                      {visibleColumns.user && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">
                              {session.userName ?? session.userEmail ?? "Unknown"}
                            </p>
                            <p className="text-xs text-slate-500">
                              {session.userEmail ?? ""}
                            </p>
                            <p className="text-xs text-slate-500">#{session.userId}</p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.ipAddress && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {session.ipAddress ?? "—"}
                        </td>
                      )}
                      {visibleColumns.userAgent && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {truncate(session.userAgent, 80)}
                        </td>
                      )}
                      {visibleColumns.expiresAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(session.expiresAt)}
                        </td>
                      )}
                      {visibleColumns.createdAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(session.createdAt)}
                        </td>
                      )}
                      {visibleColumns.revokedAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(session.revokedAt)}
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
                                aria-label={`Actions for ${session.userEmail}`}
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
                                Manage session
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveSession({ session, mode: "view" });
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white"
                              >
                                <ExternalLink className="size-4 text-slate-400" />
                                <span>View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveSession({ session, mode: "edit" });
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white"
                              >
                                <Pencil className="size-4 text-slate-400" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  const form = document.getElementById(
                                    `delete-session-${session.id}`,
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
                            id={`delete-session-${session.id}`}
                            action={deleteAdminSessionAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={session.id} />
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
          {selectedCount} of {sortedSessions.length} row(s) selected.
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
        open={Boolean(activeSession)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveSession(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>
              {activeSession?.mode === "view"
                ? "View admin session"
                : "Edit admin session"}
            </SheetTitle>
            <SheetDescription>
              {activeSession?.mode === "view"
                ? "Review session details and status."
                : "Update session details or revoke access."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {activeSession && (
              <form
                action={
                  activeSession.mode === "view"
                    ? undefined
                    : updateAdminSessionAction
                }
                className="space-y-4 text-sm"
              >
                <input
                  type="hidden"
                  name="id"
                  value={activeSession.session.id}
                />
                {activeSession.mode === "view" && (
                  <p className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    Fields are read-only. Use Edit to make changes.
                  </p>
                )}
                <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">User</span>
                  <div className="mt-1 text-sm text-slate-200">
                    {activeSession.session.userName ?? "Unknown"} (
                    {activeSession.session.userEmail ?? "—"})
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    ID: {activeSession.session.userId}
                  </div>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">IP Address</span>
                  <Input
                    name="ipAddress"
                    defaultValue={activeSession.session.ipAddress ?? ""}
                    readOnly={activeSession.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500 read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">User Agent</span>
                  <Input
                    name="userAgent"
                    defaultValue={activeSession.session.userAgent ?? ""}
                    readOnly={activeSession.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500 read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Expires At</span>
                  <input
                    type="datetime-local"
                    name="expiresAt"
                    defaultValue={formatDateTimeLocal(activeSession.session.expiresAt)}
                    disabled={activeSession.mode === "view"}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Revoked At</span>
                  <input
                    type="datetime-local"
                    name="revokedAt"
                    defaultValue={formatDateTimeLocal(activeSession.session.revokedAt)}
                    disabled={activeSession.mode === "view"}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  />
                  <span className="text-xs text-slate-500">
                    Set a date to revoke the session, or leave empty to keep it active.
                  </span>
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    <span className="font-medium text-slate-200">Created At</span>
                    <div className="mt-1 text-sm text-slate-200">
                      {formatDisplayDate(activeSession.session.createdAt)}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    <span className="font-medium text-slate-200">Status</span>
                    <div className="mt-1">
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${
                          activeSession.session.isActive
                            ? "bg-teal-500/10 text-teal-300"
                            : activeSession.session.revokedAt
                              ? "bg-red-500/10 text-red-300"
                              : "bg-amber-500/10 text-amber-300"
                        }`}
                      >
                        {activeSession.session.isActive
                          ? "Active"
                          : activeSession.session.revokedAt
                            ? "Revoked"
                            : "Expired"}
                      </span>
                    </div>
                  </div>
                </div>
                <SheetFooter className="px-0">
                  {activeSession.mode === "view" ? (
                    <SheetClose asChild>
                      <Button variant="ghost" type="button" className="w-full sm:w-auto">
                        Close
                      </Button>
                    </SheetClose>
                  ) : (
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
                        Save changes
                      </Button>
                    </div>
                  )}
                </SheetFooter>
              </form>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}

