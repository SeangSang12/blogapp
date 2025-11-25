'use client';

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Columns3,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Trash2,
  Eye,
} from "lucide-react";

import type { DraftSummary } from "@/lib/admin/drafts";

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

type DraftsDataTableProps = {
  drafts: DraftSummary[];
  createDraftAction: ServerAction;
  updateDraftAction: ServerAction;
  deleteDraftAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "title", label: "Title" },
  { id: "user", label: "Author" },
  { id: "savedAt", label: "Saved" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

function truncate(value: string | null | undefined, max: number) {
  if (!value) return "—";
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

function formatDisplayDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function DraftsDataTable({
  drafts,
  createDraftAction,
  updateDraftAction,
  deleteDraftAction,
}: DraftsDataTableProps) {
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
    key: "savedAt";
    direction: "asc" | "desc";
  }>({
    key: "savedAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [activeDraft, setActiveDraft] = useState<
    | {
        draft: DraftSummary;
        mode: "view" | "edit";
      }
    | null
  >(null);

  const queryValue = query.trim().toLowerCase();
  const filteredDrafts = useMemo(() => {
    if (!queryValue) return drafts;
    return drafts.filter((draft) => {
      const haystack = [
        draft.title,
        draft.user.name ?? "",
        draft.user.email,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [drafts, queryValue]);

  const sortedDrafts = useMemo(() => {
    const result = [...filteredDrafts];
    result.sort((a, b) => {
      const aDate = new Date(a.savedAt).getTime();
      const bDate = new Date(b.savedAt).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredDrafts, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedDrafts.length > 0 &&
    selectedRows.size > 0 &&
    sortedDrafts.every((draft) => selectedRows.has(draft.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedDrafts.map((draft) => draft.id)));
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

  function handleSort(column: "savedAt") {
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
              placeholder="Filter drafts..."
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
              New Draft
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create draft</SheetTitle>
              <SheetDescription>
                Create a new draft post.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createDraftAction} className="space-y-4 text-sm">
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
                  <span className="font-medium text-slate-200">Title</span>
                  <Input
                    name="title"
                    required
                    placeholder="Draft title"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Content</span>
                  <textarea
                    name="content"
                    rows={6}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                    placeholder="Draft content..."
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Thumbnail URL</span>
                  <Input
                    name="thumbnail"
                    placeholder="https://example.com/image.jpg"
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
                      Create draft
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
                {visibleColumns.title && (
                  <th className="px-4 py-3 font-medium text-slate-300">Title</th>
                )}
                {visibleColumns.user && (
                  <th className="px-4 py-3 font-medium text-slate-300">Author</th>
                )}
                {visibleColumns.savedAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("savedAt")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Saved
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
              {sortedDrafts.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No drafts match your filters.
                  </td>
                </tr>
              ) : (
                sortedDrafts.map((draft) => {
                  const isSelected = selectedRows.has(draft.id);
                  return (
                    <tr
                      key={draft.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(draft.id)}
                          aria-label={`Select draft ${draft.id}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.title && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">{draft.title}</p>
                            {draft.content && (
                              <p className="text-xs text-slate-500">
                                {truncate(draft.content, 80)}
                              </p>
                            )}
                          </div>
                        </td>
                      )}
                      {visibleColumns.user && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {draft.user.name ?? draft.user.email}
                        </td>
                      )}
                      {visibleColumns.savedAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(draft.savedAt)}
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
                                aria-label={`Actions for draft ${draft.id}`}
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
                                Manage draft
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveDraft({ draft, mode: "view" });
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white"
                              >
                                <Eye className="size-4 text-slate-400" />
                                <span>View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveDraft({ draft, mode: "edit" });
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
                                    `delete-draft-${draft.id}`,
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
                            id={`delete-draft-${draft.id}`}
                            action={deleteDraftAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={draft.id} />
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
          {selectedCount} of {sortedDrafts.length} row(s) selected.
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
        open={Boolean(activeDraft)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveDraft(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>
              {activeDraft?.mode === "view" ? "View draft" : "Edit draft"}
            </SheetTitle>
            <SheetDescription>
              {activeDraft?.mode === "view"
                ? "Review the draft details."
                : "Update the draft content."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {activeDraft && (
              <form
                action={activeDraft.mode === "view" ? undefined : updateDraftAction}
                className="space-y-4 text-sm"
              >
                <input type="hidden" name="id" value={activeDraft.draft.id} />
                {activeDraft.mode === "view" && (
                  <p className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    Fields are read-only. Choose Edit to make changes.
                  </p>
                )}
                <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">Author</span>
                  <div className="mt-1 text-sm text-slate-200">
                    {activeDraft.draft.user.name ?? activeDraft.draft.user.email}
                  </div>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Title</span>
                  <Input
                    name="title"
                    defaultValue={activeDraft.draft.title}
                    required
                    readOnly={activeDraft.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500 read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Content</span>
                  <textarea
                    name="content"
                    defaultValue={activeDraft.draft.content ?? ""}
                    rows={8}
                    readOnly={activeDraft.mode === "view"}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Thumbnail URL</span>
                  <Input
                    name="thumbnail"
                    defaultValue={activeDraft.draft.thumbnail ?? ""}
                    readOnly={activeDraft.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500 read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                  <span className="font-medium text-slate-200">Saved</span>
                  <div className="mt-1 text-sm text-slate-200">
                    {formatDisplayDate(activeDraft.draft.savedAt)}
                  </div>
                </div>
                <SheetFooter className="px-0">
                  {activeDraft.mode === "view" ? (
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

