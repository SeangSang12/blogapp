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

import type { AdminAuditLogSummary } from "@/lib/admin/audit-logs";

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

type AuditLogsDataTableProps = {
  auditLogs: AdminAuditLogSummary[];
  createAuditLogAction: ServerAction;
  deleteAuditLogAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "action", label: "Action" },
  { id: "resourceType", label: "Resource Type" },
  { id: "resourceId", label: "Resource ID" },
  { id: "actor", label: "Actor" },
  { id: "ipAddress", label: "IP Address" },
  { id: "createdAt", label: "Created" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

function formatDisplayDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function AuditLogsDataTable({
  auditLogs,
  createAuditLogAction,
  deleteAuditLogAction,
}: AuditLogsDataTableProps) {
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
  const filteredAuditLogs = useMemo(() => {
    if (!queryValue) return auditLogs;
    return auditLogs.filter((log) => {
      const haystack = [
        log.action,
        log.resourceType,
        log.resourceId ?? "",
        log.actor?.name ?? "",
        log.actor?.email ?? "",
        log.ipAddress ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [auditLogs, queryValue]);

  const sortedAuditLogs = useMemo(() => {
    const result = [...filteredAuditLogs];
    result.sort((a, b) => {
      const aDate = new Date(a.createdAt).getTime();
      const bDate = new Date(b.createdAt).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredAuditLogs, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedAuditLogs.length > 0 &&
    selectedRows.size > 0 &&
    sortedAuditLogs.every((log) => selectedRows.has(log.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedAuditLogs.map((log) => log.id)));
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
              placeholder="Filter audit logs..."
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
              New Audit Log
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create audit log</SheetTitle>
              <SheetDescription>
                Manually create an audit log entry.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createAuditLogAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Actor ID (optional)</span>
                  <Input
                    name="actorId"
                    placeholder="1"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Action</span>
                  <Input
                    name="action"
                    required
                    placeholder="create"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Resource Type</span>
                  <Input
                    name="resourceType"
                    required
                    placeholder="user"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Resource ID (optional)</span>
                  <Input
                    name="resourceId"
                    placeholder="123"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Metadata (JSON, optional)</span>
                  <textarea
                    name="metadata"
                    rows={4}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                    placeholder='{"key": "value"}'
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">IP Address (optional)</span>
                  <Input
                    name="ipAddress"
                    placeholder="192.168.1.1"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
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
                      Create audit log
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
                {visibleColumns.action && (
                  <th className="px-4 py-3 font-medium text-slate-300">Action</th>
                )}
                {visibleColumns.resourceType && (
                  <th className="px-4 py-3 font-medium text-slate-300">Resource Type</th>
                )}
                {visibleColumns.resourceId && (
                  <th className="px-4 py-3 font-medium text-slate-300">Resource ID</th>
                )}
                {visibleColumns.actor && (
                  <th className="px-4 py-3 font-medium text-slate-300">Actor</th>
                )}
                {visibleColumns.ipAddress && (
                  <th className="px-4 py-3 font-medium text-slate-300">IP Address</th>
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
              {sortedAuditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No audit logs match your filters.
                  </td>
                </tr>
              ) : (
                sortedAuditLogs.map((log) => {
                  const isSelected = selectedRows.has(log.id);
                  return (
                    <tr
                      key={log.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(log.id)}
                          aria-label={`Select audit log ${log.id}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.action && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {log.action}
                        </td>
                      )}
                      {visibleColumns.resourceType && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {log.resourceType}
                        </td>
                      )}
                      {visibleColumns.resourceId && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {log.resourceId ?? "—"}
                        </td>
                      )}
                      {visibleColumns.actor && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {log.actor ? log.actor.name ?? log.actor.email : "—"}
                        </td>
                      )}
                      {visibleColumns.ipAddress && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {log.ipAddress ?? "—"}
                        </td>
                      )}
                      {visibleColumns.createdAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(log.createdAt)}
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
                                aria-label={`Actions for audit log ${log.id}`}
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
                                Manage audit log
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  const form = document.getElementById(
                                    `delete-audit-log-${log.id}`,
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
                            id={`delete-audit-log-${log.id}`}
                            action={deleteAuditLogAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={log.id} />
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
          {selectedCount} of {sortedAuditLogs.length} row(s) selected.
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

