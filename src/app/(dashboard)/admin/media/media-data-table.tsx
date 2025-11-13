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
} from "lucide-react";

import type { BlogOption, MediaSummary, MediaTypeValue } from "@/lib/admin/media";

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

const MEDIA_TYPES: MediaTypeValue[] = ["image", "video"];

type ServerAction = (formData: FormData) => void | Promise<void>;

type MediaDataTableProps = {
  mediaItems: MediaSummary[];
  blogs: BlogOption[];
  createMediaAction: ServerAction;
  updateMediaAction: ServerAction;
  deleteMediaAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "filePath", label: "File path" },
  { id: "fileType", label: "Type" },
  { id: "blog", label: "Blog" },
  { id: "createdAt", label: "Created" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function MediaDataTable({
  mediaItems,
  blogs,
  createMediaAction,
  updateMediaAction,
  deleteMediaAction,
}: MediaDataTableProps) {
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
    key: "createdAt" | "filePath";
    direction: "asc" | "desc";
  }>({
    key: "createdAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [activeMedia, setActiveMedia] = useState<
    | {
        item: MediaSummary;
        mode: "view" | "edit";
      }
    | null
  >(null);

  const blogLookup = useMemo(() => {
    const map = new Map<string, { title: string; slug: string }>();
    blogs.forEach((blog) => {
      map.set(blog.id, { title: blog.title, slug: blog.slug });
    });
    return map;
  }, [blogs]);

  const queryValue = query.trim().toLowerCase();
  const filteredMedia = useMemo(() => {
    if (!queryValue) return mediaItems;
    return mediaItems.filter((item) => {
      const blogInfo = blogLookup.get(item.blogId);
      const haystack = [
        item.filePath,
        item.fileType,
        blogInfo?.title ?? "",
        blogInfo?.slug ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [mediaItems, queryValue, blogLookup]);

  const sortedMedia = useMemo(() => {
    const result = [...filteredMedia];
    result.sort((a, b) => {
      if (sortConfig.key === "filePath") {
        const aPath = a.filePath.toLowerCase();
        const bPath = b.filePath.toLowerCase();
        if (aPath === bPath) return 0;
        return sortConfig.direction === "asc"
          ? aPath.localeCompare(bPath)
          : bPath.localeCompare(aPath);
      }
      const aDate = new Date(a.createdAt).getTime();
      const bDate = new Date(b.createdAt).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredMedia, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedMedia.length > 0 &&
    selectedRows.size > 0 &&
    sortedMedia.every((item) => selectedRows.has(item.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedMedia.map((item) => item.id)));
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

  function handleSort(column: "filePath" | "createdAt") {
    setSortConfig((prev) => {
      if (prev.key === column) {
        return {
          key: column,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return {
        key: column,
        direction: column === "filePath" ? "asc" : "desc",
      };
    });
  }

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-1 items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Filter media..."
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
              New media
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Add media to blog</SheetTitle>
              <SheetDescription>
                Attach a new media asset to a blog post.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createMediaAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Blog post</span>
                  <select
                    name="blogId"
                    required
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  >
                    <option value="">Select blog</option>
                    {blogs.map((blog) => (
                      <option key={blog.id} value={blog.id}>
                        {blog.title} — {blog.slug}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">File path</span>
                  <Input
                    name="filePath"
                    required
                    placeholder="/uploads/hero.png"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Media type</span>
                  <select
                    name="fileType"
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                    defaultValue="image"
                  >
                    {MEDIA_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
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
                      Create media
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
                {visibleColumns.filePath && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("filePath")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      File path
                      <ArrowUpDown className="size-4 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleColumns.fileType && (
                  <th className="px-4 py-3 font-medium text-slate-300">Type</th>
                )}
                {visibleColumns.blog && (
                  <th className="px-4 py-3 font-medium text-slate-300">Blog</th>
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
              {sortedMedia.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No media found. Try adjusting the filters.
                  </td>
                </tr>
              ) : (
                sortedMedia.map((item) => {
                  const blogInfo = blogLookup.get(item.blogId);
                  const isSelected = selectedRows.has(item.id);

                  return (
                    <tr
                      key={item.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(item.id)}
                          aria-label={`Select media ${item.filePath}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.filePath && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white break-all">
                              {item.filePath}
                            </p>
                            <p className="text-xs text-slate-400">#{item.id}</p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.fileType && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {item.fileType}
                        </td>
                      )}
                      {visibleColumns.blog && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {blogInfo ? (
                            <span>
                              {blogInfo.title}{" "}
                              <span className="text-slate-500">({blogInfo.slug})</span>
                            </span>
                          ) : (
                            <span className="text-slate-500">Unassigned</span>
                          )}
                        </td>
                      )}
                      {visibleColumns.createdAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDate(item.createdAt)}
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
                                aria-label={`Actions for media ${item.filePath}`}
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
                                Manage media
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveMedia({ item, mode: "edit" });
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
                                    `delete-media-${item.id}`,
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
                            id={`delete-media-${item.id}`}
                            action={deleteMediaAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={item.id} />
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
          {selectedCount} of {sortedMedia.length} row(s) selected.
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
        open={Boolean(activeMedia)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveMedia(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>Edit media</SheetTitle>
            <SheetDescription>
              Update the file path, type, or blog association.
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {activeMedia && (
              <form action={updateMediaAction} className="space-y-4 text-sm">
                <input type="hidden" name="id" value={activeMedia.item.id} />
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Blog post</span>
                  <select
                    name="blogId"
                    defaultValue={activeMedia.item.blogId}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  >
                    {blogs.map((blog) => (
                      <option key={blog.id} value={blog.id}>
                        {blog.title} — {blog.slug}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">File path</span>
                  <Input
                    name="filePath"
                    defaultValue={activeMedia.item.filePath}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Media type</span>
                  <select
                    name="fileType"
                    defaultValue={activeMedia.item.fileType}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                  >
                    {MEDIA_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1)}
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
                      Save changes
                    </Button>
                  </div>
                </SheetFooter>
              </form>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </section>
  );
}


