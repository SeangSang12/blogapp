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

import type { CategorySummary } from "@/lib/admin/categories";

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

type CategoriesDataTableProps = {
  categories: CategorySummary[];
  createCategoryAction: ServerAction;
  updateCategoryAction: ServerAction;
  deleteCategoryAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "name", label: "Name" },
  { id: "slug", label: "Slug" },
  { id: "description", label: "Description" },
  { id: "blogCount", label: "Blogs linked" },
  { id: "updatedAt", label: "Updated" },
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

export function CategoriesDataTable({
  categories,
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
}: CategoriesDataTableProps) {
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
    key: "name" | "updatedAt";
    direction: "asc" | "desc";
  }>({
    key: "updatedAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<
    | {
        category: CategorySummary;
        mode: "view" | "edit";
      }
    | null
  >(null);

  const queryValue = query.trim().toLowerCase();
  const filteredCategories = useMemo(() => {
    if (!queryValue) return categories;
    return categories.filter((category) => {
      const haystack = [
        category.name,
        category.slug,
        category.description ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [categories, queryValue]);

  const sortedCategories = useMemo(() => {
    const result = [...filteredCategories];
    result.sort((a, b) => {
      if (sortConfig.key === "name") {
        const aName = a.name.toLowerCase();
        const bName = b.name.toLowerCase();
        if (aName === bName) return 0;
        return sortConfig.direction === "asc"
          ? aName.localeCompare(bName)
          : bName.localeCompare(aName);
      }
      const aDate = new Date(a.lastUpdated).getTime();
      const bDate = new Date(b.lastUpdated).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredCategories, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedCategories.length > 0 &&
    selectedRows.size > 0 &&
    sortedCategories.every((category) => selectedRows.has(category.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedCategories.map((category) => category.id)));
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

  function handleSort(column: "name" | "updatedAt") {
    setSortConfig((prev) => {
      if (prev.key === column) {
        return {
          key: column,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key: column, direction: column === "name" ? "asc" : "desc" };
    });
  }

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-1 items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Filter categories..."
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
              New Category
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create category</SheetTitle>
              <SheetDescription>
                Provide a name, optional slug, and description to add a new
                category.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createCategoryAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Name</span>
                  <Input
                    name="name"
                    required
                    placeholder="Product updates"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Slug</span>
                  <Input
                    name="slug"
                    placeholder="product-updates"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                  <span className="text-xs text-slate-500">
                    Leave empty to auto-generate from the name.
                  </span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Description</span>
                  <textarea
                    name="description"
                    rows={4}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                    placeholder="Summaries about the latest product improvements."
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
                      Create category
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
                {visibleColumns.name && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("name")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Name
                      <ArrowUpDown className="size-4 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleColumns.slug && (
                  <th className="px-4 py-3 font-medium text-slate-300">Slug</th>
                )}
                {visibleColumns.description && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    Description
                  </th>
                )}
                {visibleColumns.blogCount && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    Blogs linked
                  </th>
                )}
                {visibleColumns.updatedAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("updatedAt")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Updated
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
              {sortedCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No categories match your filters.
                  </td>
                </tr>
              ) : (
                sortedCategories.map((category) => {
                  const isSelected = selectedRows.has(category.id);
                  return (
                    <tr
                      key={category.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(category.id)}
                          aria-label={`Select ${category.name}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.name && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">{category.name}</p>
                            <p className="text-xs text-slate-500">
                              Last updated {formatDisplayDate(category.lastUpdated)}
                            </p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.slug && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {category.slug}
                        </td>
                      )}
                      {visibleColumns.description && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {truncate(category.description, 120)}
                        </td>
                      )}
                      {visibleColumns.blogCount && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {category.blogCount}
                        </td>
                      )}
                      {visibleColumns.updatedAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(category.lastUpdated)}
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
                                aria-label={`Actions for ${category.name}`}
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
                                Manage category
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveCategory({ category, mode: "view" });
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white"
                              >
                                <Eye className="size-4 text-slate-400" />
                                <span>View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActiveCategory({ category, mode: "edit" });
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
                                    `delete-category-${category.id}`,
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
                            id={`delete-category-${category.id}`}
                            action={deleteCategoryAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={category.id} />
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
          {selectedCount} of {sortedCategories.length} row(s) selected.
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
        open={Boolean(activeCategory)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveCategory(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>
              {activeCategory?.mode === "view" ? "View category" : "Edit category"}
            </SheetTitle>
            <SheetDescription>
              {activeCategory?.mode === "view"
                ? "Review the category details."
                : "Update the category name, slug, or description."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {activeCategory && (
              <form
                action={activeCategory.mode === "view" ? undefined : updateCategoryAction}
                className="space-y-4 text-sm"
              >
                <input type="hidden" name="id" value={activeCategory.category.id} />
                {activeCategory.mode === "view" && (
                  <p className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    Fields are read-only. Choose Edit to make changes.
                  </p>
                )}
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Name</span>
                  <Input
                    name="name"
                    defaultValue={activeCategory.category.name}
                    required
                    readOnly={activeCategory.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500 read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Slug</span>
                  <Input
                    name="slug"
                    defaultValue={activeCategory.category.slug}
                    readOnly={activeCategory.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500 read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Description</span>
                  <textarea
                    name="description"
                    defaultValue={activeCategory.category.description ?? ""}
                    rows={4}
                    readOnly={activeCategory.mode === "view"}
                    className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none read-only:cursor-not-allowed read-only:text-slate-400"
                  />
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    <span className="font-medium text-slate-200">Blogs linked</span>
                    <div className="mt-1 text-sm text-slate-200">
                      {activeCategory.category.blogCount}
                    </div>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    <span className="font-medium text-slate-200">Last updated</span>
                    <div className="mt-1 text-sm text-slate-200">
                      {formatDisplayDate(activeCategory.category.lastUpdated)}
                    </div>
                  </div>
                </div>
                <SheetFooter className="px-0">
                  {activeCategory.mode === "view" ? (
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


