'use client';

import { useMemo, useState, useEffect } from "react";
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

import type { AuthorOption, PostAdminSummary } from "@/lib/admin/posts";
import type { CategorySummary } from "@/lib/admin/categories";
import type { TagOption } from "@/lib/admin/tags";

import { Button } from "@/components/shared/ui/button";
import { Input } from "@/components/shared/ui/input";
import { RichTextEditor } from "@/components/shared/ui/rich-text-editor";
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

type PostsDataTableProps = {
  posts: PostAdminSummary[];
  authors: AuthorOption[];
  categories: CategorySummary[];
  tags: TagOption[];
  createPostAction: ServerAction;
  updatePostAction: ServerAction;
  deletePostAction: ServerAction;
};

const COLUMN_OPTIONS = [
  { id: "status", label: "Status" },
  { id: "title", label: "Title" },
  { id: "author", label: "Author" },
  { id: "category", label: "Category" },
  { id: "tags", label: "Tags" },
  { id: "updatedAt", label: "Updated" },
  { id: "publishedAt", label: "Published" },
] as const;

type ColumnId = (typeof COLUMN_OPTIONS)[number]["id"];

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

function formatDisplayDate(value: string | null) {
  if (!value) return "Draft";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function PostsDataTable({
  posts,
  authors,
  categories,
  tags,
  createPostAction,
  updatePostAction,
  deletePostAction,
}: PostsDataTableProps) {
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
    key: "title" | "updatedAt";
    direction: "asc" | "desc";
  }>({
    key: "updatedAt",
    direction: "desc",
  });
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [activePost, setActivePost] = useState<
    | {
        post: PostAdminSummary;
        mode: "view" | "edit";
      }
    | null
  >(null);
  const [createContent, setCreateContent] = useState("");
  const [editContent, setEditContent] = useState("");

  // Initialize edit content when post is selected
  useEffect(() => {
    if (activePost) {
      setEditContent(activePost.post.content);
    }
  }, [activePost]);

  // Reset create content when form opens/closes
  useEffect(() => {
    if (!isCreateOpen) {
      setCreateContent("");
    }
  }, [isCreateOpen]);

  const queryValue = query.trim().toLowerCase();
  const filteredPosts = useMemo(() => {
    if (!queryValue) return posts;
    return posts.filter((post) => {
      const haystack = [
        post.title,
        post.slug,
        post.authorName ?? "",
        post.categoryName ?? "",
        post.tags.map((tag) => tag.name).join(" "),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(queryValue);
    });
  }, [posts, queryValue]);

  const sortedPosts = useMemo(() => {
    const result = [...filteredPosts];
    result.sort((a, b) => {
      if (sortConfig.key === "title") {
        const aTitle = a.title.toLowerCase();
        const bTitle = b.title.toLowerCase();
        if (aTitle === bTitle) return 0;
        return sortConfig.direction === "asc"
          ? aTitle.localeCompare(bTitle)
          : bTitle.localeCompare(aTitle);
      }
      const aDate = new Date(a.updatedAt).getTime();
      const bDate = new Date(b.updatedAt).getTime();
      return sortConfig.direction === "asc" ? aDate - bDate : bDate - aDate;
    });
    return result;
  }, [filteredPosts, sortConfig]);

  const selectedCount = useMemo(() => selectedRows.size, [selectedRows]);
  const allVisibleSelected =
    sortedPosts.length > 0 &&
    selectedRows.size > 0 &&
    sortedPosts.every((post) => selectedRows.has(post.id));

  const visibleColumnCount = useMemo(
    () => Object.values(visibleColumns).filter(Boolean).length,
    [visibleColumns],
  );

  function toggleSelectAll(checked: boolean) {
    if (checked) {
      setSelectedRows(new Set(sortedPosts.map((post) => post.id)));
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

  function handleSort(column: "title" | "updatedAt") {
    setSortConfig((prev) => {
      if (prev.key === column) {
        return {
          key: column,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key: column, direction: column === "title" ? "asc" : "desc" };
    });
  }

  return (
    <section className="flex flex-1 flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex w-full flex-1 items-center gap-3">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <Input
              placeholder="Filter posts..."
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
              New Post
            </Button>
          </SheetTrigger>
          <SheetContent
            side="right"
            className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
          >
            <SheetHeader className="px-6 pt-6">
              <SheetTitle>Create post</SheetTitle>
              <SheetDescription>
                Draft a new story, assign authors and tags, and optionally publish
                immediately.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <form action={createPostAction} className="space-y-4 text-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Title</span>
                  <Input
                    name="title"
                    required
                    placeholder="e.g. Mastering Prisma with Next.js"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Slug</span>
                  <Input
                    name="slug"
                    placeholder="mastering-prisma"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                  <span className="text-xs text-slate-500">
                    Leave empty to auto-generate from the title.
                  </span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Thumbnail URL</span>
                  <Input
                    name="thumbnail"
                    placeholder="https://images.example.com/post.jpg"
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-slate-200">Author</span>
                    <select
                      name="authorId"
                      required
                      className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                    >
                      <option value="">Select author</option>
                      {authors.map((author) => (
                        <option key={author.id} value={author.id}>
                          {author.name} ({author.email})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-slate-200">Category</span>
                    <select
                      name="categoryId"
                      className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {tags.length > 0 && (
                  <fieldset className="space-y-2">
                    <span className="font-medium text-slate-200">Tags</span>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <label
                          key={tag.id}
                          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-xs text-slate-200"
                        >
                          <input
                            type="checkbox"
                            name="tagIds"
                            value={tag.id}
                            className="size-3 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                          />
                          <span>#{tag.name}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Content</span>
                  <input type="hidden" name="content" value={createContent} />
                  <RichTextEditor
                    value={createContent}
                    onChange={setCreateContent}
                    placeholder="Write your story..."
                  />
                  {(!createContent.trim() || createContent.replace(/<[^>]*>/g, "").trim() === "") && (
                    <p className="text-xs text-red-400 mt-1">
                      Content is required
                    </p>
                  )}
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      name="isPublished"
                      className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                    />
                    <span>Publish immediately</span>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-slate-200">
                      Publish date (optional)
                    </span>
                    <input
                      type="datetime-local"
                      name="publishedAt"
                      className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none"
                    />
                  </label>
                </div>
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
                      Create post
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
                {visibleColumns.title && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    <button
                      type="button"
                      onClick={() => handleSort("title")}
                      className="inline-flex items-center gap-1 text-slate-300"
                    >
                      Title
                      <ArrowUpDown className="size-4 opacity-60" />
                    </button>
                  </th>
                )}
                {visibleColumns.author && (
                  <th className="px-4 py-3 font-medium text-slate-300">Author</th>
                )}
                {visibleColumns.category && (
                  <th className="px-4 py-3 font-medium text-slate-300">Category</th>
                )}
                {visibleColumns.tags && (
                  <th className="px-4 py-3 font-medium text-slate-300">Tags</th>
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
                {visibleColumns.publishedAt && (
                  <th className="px-4 py-3 font-medium text-slate-300">
                    Published
                  </th>
                )}
                <th className="px-4 py-3 font-medium text-right text-slate-300">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {sortedPosts.length === 0 ? (
                <tr>
                  <td
                    colSpan={visibleColumnCount + 2}
                    className="px-4 py-12 text-center text-sm text-slate-400"
                  >
                    No posts match your filters.
                  </td>
                </tr>
              ) : (
                sortedPosts.map((post) => {
                  const isSelected = selectedRows.has(post.id);
                  return (
                    <tr
                      key={post.id}
                      className={`transition hover:bg-slate-950/60 ${
                        isSelected ? "bg-slate-950/60" : ""
                      }`}
                    >
                      <td className="px-4 py-4 align-middle">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleRow(post.id)}
                          aria-label={`Select ${post.title}`}
                          className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500"
                        />
                      </td>
                      {visibleColumns.status && (
                        <td className="px-4 py-4 align-middle">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                              post.isPublished
                                ? "bg-teal-500/10 text-teal-300"
                                : "bg-amber-500/10 text-amber-300"
                            }`}
                          >
                            {post.isPublished ? "Published" : "Draft"}
                          </span>
                        </td>
                      )}
                      {visibleColumns.title && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-semibold text-white">{post.title}</p>
                            <p className="text-xs text-slate-500">
                              {post.slug || "Slug will be generated"}
                            </p>
                            <p className="text-xs text-slate-500 line-clamp-2">
                              {post.excerpt}
                            </p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.author && (
                        <td className="px-4 py-4 align-middle">
                          <div className="space-y-1">
                            <p className="font-medium text-slate-200">
                              {post.authorName ?? "Unknown"}
                            </p>
                            <p className="text-xs text-slate-500">#{post.authorId}</p>
                          </div>
                        </td>
                      )}
                      {visibleColumns.category && (
                        <td className="px-4 py-4 align-middle">
                          {post.categoryName ? (
                            <span className="inline-flex items-center rounded-full border border-white/10 bg-slate-950/40 px-3 py-1 text-xs text-slate-200">
                              {post.categoryName}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-500">Uncategorized</span>
                          )}
                        </td>
                      )}
                      {visibleColumns.tags && (
                        <td className="px-4 py-4 align-middle">
                          {post.tags.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                              {post.tags.map((tag) => (
                                <span
                                  key={tag.id}
                                  className="inline-flex items-center rounded-full border border-white/10 bg-slate-950/30 px-2.5 py-1 text-xs text-slate-200"
                                >
                                  #{tag.name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-500">—</span>
                          )}
                        </td>
                      )}
                      {visibleColumns.updatedAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(post.updatedAt)}
                        </td>
                      )}
                      {visibleColumns.publishedAt && (
                        <td className="px-4 py-4 align-middle text-xs text-slate-400">
                          {formatDisplayDate(post.publishedAt)}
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
                                aria-label={`Actions for ${post.title}`}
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
                                Manage post
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/10" />
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActivePost({ post, mode: "view" });
                                }}
                                className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10 focus:bg-white/10 focus:text-white"
                              >
                                <ExternalLink className="size-4 text-slate-400" />
                                <span>View</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={(event) => {
                                  event.preventDefault();
                                  setActivePost({ post, mode: "edit" });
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
                                    `delete-post-${post.id}`,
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
                            id={`delete-post-${post.id}`}
                            action={deletePostAction}
                            className="hidden"
                          >
                            <input type="hidden" name="id" value={post.id} />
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
          {selectedCount} of {sortedPosts.length} row(s) selected.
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
        open={Boolean(activePost)}
        onOpenChange={(open) => {
          if (!open) {
            setActivePost(null);
          }
        }}
      >
        <SheetContent
          side="right"
          className="border-white/10 bg-slate-950/95 text-slate-200 sm:max-w-xl"
        >
          <SheetHeader className="px-6 pt-6">
            <SheetTitle>
              {activePost?.mode === "view" ? "View post" : "Edit post"}
            </SheetTitle>
            <SheetDescription>
              {activePost?.mode === "view"
                ? "Review metadata, content, and publication settings."
                : "Update metadata, content, and publication settings for the selected post."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-6 pb-6">
            {activePost && (
              <form
                action={activePost.mode === "view" ? undefined : updatePostAction}
                className="space-y-4 text-sm"
              >
                <input type="hidden" name="id" value={activePost.post.id} />
                {activePost.mode === "view" && (
                  <p className="rounded-lg border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                    Fields are read-only. Use Edit to make changes.
                  </p>
                )}
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Title</span>
                  <Input
                    name="title"
                    defaultValue={activePost.post.title}
                    required
                    readOnly={activePost.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Slug</span>
                  <Input
                    name="slug"
                    defaultValue={activePost.post.slug}
                    readOnly={activePost.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Thumbnail URL</span>
                  <Input
                    name="thumbnail"
                    defaultValue={activePost.post.thumbnail ?? ""}
                    readOnly={activePost.mode === "view"}
                    className="bg-slate-900/60 text-slate-200 placeholder:text-slate-500"
                  />
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-slate-200">Author</span>
                    <select
                      name="authorId"
                      defaultValue={activePost.post.authorId}
                      required
                      disabled={activePost.mode === "view"}
                      className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-500"
                    >
                      <option value="">Select author</option>
                      {authors.map((author) => (
                        <option key={author.id} value={author.id}>
                          {author.name} ({author.email})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-slate-200">Category</span>
                    <select
                      name="categoryId"
                      defaultValue={activePost.post.categoryId ?? ""}
                      disabled={activePost.mode === "view"}
                      className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-500"
                    >
                      <option value="">Uncategorized</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {tags.length > 0 && (
                  <fieldset className="space-y-2">
                    <span className="font-medium text-slate-200">Tags</span>
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <label
                          key={tag.id}
                          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/60 px-3 py-1 text-xs text-slate-200"
                        >
                          <input
                            type="checkbox"
                            name="tagIds"
                            value={tag.id}
                            defaultChecked={activePost.post.tagIds.includes(tag.id)}
                            disabled={activePost.mode === "view"}
                            className="size-3 rounded border border-white/20 bg-slate-950/40 accent-teal-500 disabled:opacity-50"
                          />
                          <span>#{tag.name}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                )}
                <label className="flex flex-col gap-1">
                  <span className="font-medium text-slate-200">Content</span>
                  {activePost.mode === "view" ? (
                    <div 
                      className="prose prose-invert max-w-none rounded-md border border-white/10 bg-slate-900/60 p-4 text-sm text-slate-200 min-h-[200px]"
                      dangerouslySetInnerHTML={{ __html: activePost.post.content }}
                    />
                  ) : (
                    <>
                      <input type="hidden" name="content" value={editContent} />
                      <RichTextEditor
                        value={editContent}
                        onChange={setEditContent}
                        placeholder="Write your story..."
                      />
                      {(!editContent.trim() || editContent.replace(/<[^>]*>/g, "").trim() === "") && (
                        <p className="text-xs text-red-400 mt-1">
                          Content is required
                        </p>
                      )}
                    </>
                  )}
                </label>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm text-slate-300">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={activePost.post.isPublished}
                      disabled={activePost.mode === "view"}
                      className="size-4 rounded border border-white/20 bg-slate-950/40 accent-teal-500 disabled:opacity-50"
                    />
                    <span>Post is published</span>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium text-slate-200">Publish date</span>
                    <input
                      type="datetime-local"
                      name="publishedAt"
                      defaultValue={formatDateTimeLocal(activePost.post.publishedAt)}
                      disabled={activePost.mode === "view"}
                      className="rounded-md border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 focus:border-teal-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-500"
                    />
                  </label>
                </div>
                <SheetFooter className="px-0">
                  {activePost.mode === "view" ? (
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


