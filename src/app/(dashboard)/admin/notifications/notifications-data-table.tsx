'use client';

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Columns3,
  MoreHorizontal,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import type { NotificationSummary } from "@/lib/admin/notifications";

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

type NotificationsDataTableProps = {
  notifications: NotificationSummary[];
  createNotificationAction: ServerAction;
  updateNotificationAction: ServerAction;
  deleteNotificationAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "type", label: "Type" },
  { id: "user", label: "User" },
  { id: "isRead", label: "Read" },
  { id: "createdAt", label: "Created" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

function formatDisplayDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function NotificationsDataTable({
  notifications,
  createNotificationAction,
  updateNotificationAction,
  deleteNotificationAction,
}: NotificationsDataTableProps) {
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
    key: "createdAt";
    direction: "asc" | "desc";
  }>({
    key: "createdAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);

  const queryValue = query.trim().toLowerCase();
  const filteredNotifications = useMemo(() => {
    if (!queryValue) return notifications;
    return notifications.filter((notification) => {
      const haystack = [
        notification.type,
        notification.user.name ?? "",
        notification.user.email,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [notifications, queryValue]);

  const sortedNotifications = useMemo(() => {
    const result = [...filteredNotifications];
    result.sort((a, b) => {
      const aDate = new Date(a.createdAt).getTime();
      const bDate = new Date(b.createdAt).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredNotifications, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedNotifications.length > 0 &&
    selectedRows.size > 0 &&
    sortedNotifications.every((notification) => selectedRows.has(notification.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedNotifications.map((notification) => notification.id)));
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

  function handleSort(column: "createdAt") {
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
              placeholder="Filter notifications..."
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
              New Notification
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create notification</SheetTitle>
              <SheetDescription>
                Create a new notification for a user.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createNotificationAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">User ID</span>
                  <Input
                    name="userId"
                    required
                    placeholder="1"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Type</span>
                  <Input
                    name="type"
                    required
                    placeholder="comment_reply"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Data (JSON, optional)</span>
                  <textarea
                    name="data"
                    rows={4}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                    placeholder='{"key": "value"}'
                  />
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="isRead"
                    value="true"
                    className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                  />
                  <span className="text-sm text-slate-200">Mark as read</span>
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
                      Create notification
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
                {visibleColumns.type && (
                  <th className="px-4 py-3 font-medium text-slate-300">Type</th>
                )}
                {visibleColumns.user && (
                  <th className="px-4 py-3 font-medium text-slate-300">User</th>
                )}
                {visibleColumns.isRead && (
                  <th className="px-4 py-3 font-medium text-slate-300">Read</th>
                )}
                {visibleColumns.createdAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("createdAt")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Created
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
              {sortedNotifications.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No notifications match your filters.
                  </td>
                </tr>
              ) : (
                sortedNotifications.map((notification) => {
                  const isSelected = selectedRows.has(notification.id);
                  return (
                    <tr
                      key={notification.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(notification.id)}
                          aria-label={`Select notification ${notification.id}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.type && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {notification.type}
                        </td>
                      )}
                      {visibleColumns.user && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {notification.user.name ?? notification.user.email}
                        </td>
                      )}
                      {visibleColumns.isRead && (
                        <td className="px-4 py-4 align-middle">
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                              notification.isRead
                                ? "bg-green-500/20 text-green-400"
                                : "bg-yellow-500/20 text-yellow-400"
                            }`}
                          >
                            {notification.isRead ? "Read" : "Unread"}
                          </span>
                        </td>
                      )}
                      {visibleColumns.createdAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(notification.createdAt)}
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
                                aria-label={`Actions for notification ${notification.id}`}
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
                                Manage notification
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  const form = document.getElementById(
                                    `delete-notification-${notification.id}`,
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
                            id={`delete-notification-${notification.id}`}
                            action={deleteNotificationAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={notification.id} />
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
          {selectedCount} of {sortedNotifications.length} row(s) selected.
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
    </section>
  );
}

