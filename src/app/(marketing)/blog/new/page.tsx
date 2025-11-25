'use client';

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/shared/ui/button";
import { Input } from "@/components/shared/ui/input";
import { RichTextEditor } from "@/components/shared/ui/rich-text-editor";
import { useAuth } from "@/hooks/use-auth";

type Category = {
  id: string;
  name: string;
  slug: string;
};

type Tag = {
  id: string;
  name: string;
  slug: string;
};

export default function CreatePostPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [content, setContent] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [uploadMethod, setUploadMethod] = useState<"url" | "upload">("url");
  const [uploading, setUploading] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/signin");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    async function loadData() {
      try {
        const [categoriesRes, tagsRes] = await Promise.all([
          fetch("/api/categories"),
          fetch("/api/tags"),
        ]);

        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json();
          setCategories(categoriesData.categories || []);
        }

        if (tagsRes.ok) {
          const tagsData = await tagsRes.json();
          setTags(tagsData.tags || []);
        }
      } catch (err) {
        console.error("Failed to load categories/tags", err);
      } finally {
        setLoadingData(false);
      }
    }

    loadData();
  }, []);

  function handleTagToggle(tagId: string) {
    setSelectedTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setError("Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("File size too large. Maximum size is 5MB.");
        return;
      }

      setThumbnailFile(file);
      setError("");

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleFileUpload(): Promise<string | null> {
    if (!thumbnailFile) return null;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", thumbnailFile);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to upload image");
      }

      return data.url;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to upload image";
      setError(errorMessage);
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Validate content (strip HTML tags for validation)
    const textContent = content.replace(/<[^>]*>/g, "").trim();
    if (!textContent) {
      setError("Content is required");
      return;
    }

    setLoading(true);

    try {
      // Upload file if using file upload method
      let thumbnailUrl = thumbnail;
      if (uploadMethod === "upload" && thumbnailFile) {
        const uploadedUrl = await handleFileUpload();
        if (uploadedUrl) {
          thumbnailUrl = uploadedUrl;
        } else {
          setLoading(false);
          return; // Error already set in handleFileUpload
        }
      }

      const response = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug: slug || undefined,
          content, // This will contain HTML from Quill
          thumbnail: thumbnailUrl || undefined,
          categoryId: categoryId || undefined,
          tagIds: selectedTagIds,
          isPublished,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create post");
        return;
      }

      router.push(`/blog/${data.post.slug}`);
      router.refresh();
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || loadingData) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
        <div className="text-center text-slate-400">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm font-medium text-teal-400 transition hover:text-teal-300"
        >
          ← Back to home
        </Link>
      </div>

      <div className="space-y-8 rounded-2xl border border-white/10 bg-slate-900/60 p-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Create New Post</h1>
          <p className="mt-2 text-sm text-slate-400">
            Share your thoughts with the community
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="rounded-lg border border-red-500/50 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <label
              htmlFor="title"
              className="text-sm font-medium text-slate-200"
            >
              Title *
            </label>
            <Input
              id="title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter post title"
              className="bg-slate-950/40 text-slate-200 placeholder:text-slate-500"
              maxLength={255}
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="slug"
              className="text-sm font-medium text-slate-200"
            >
              Slug (optional)
            </label>
            <Input
              id="slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="Auto-generated from title"
              className="bg-slate-950/40 text-slate-200 placeholder:text-slate-500"
            />
            <p className="text-xs text-slate-500">
              Leave empty to auto-generate from title
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="content"
              className="text-sm font-medium text-slate-200"
            >
              Content *
            </label>
            <RichTextEditor
              value={content}
              onChange={setContent}
              placeholder="Write your post content here..."
            />
            {!content.trim() && (
              <p className="text-xs text-red-400 mt-1">
                Content is required
              </p>
            )}
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-200">
                Thumbnail (optional)
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="uploadMethod"
                    value="url"
                    checked={uploadMethod === "url"}
                    onChange={() => {
                      setUploadMethod("url");
                      setThumbnailFile(null);
                      setThumbnailPreview("");
                      // Clear file input
                      const fileInput = document.getElementById("thumbnailFile") as HTMLInputElement;
                      if (fileInput) fileInput.value = "";
                    }}
                    className="h-4 w-4 text-teal-500 focus:ring-teal-400/30"
                  />
                  <span className="text-sm text-slate-300">Enter URL</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="uploadMethod"
                    value="upload"
                    checked={uploadMethod === "upload"}
                    onChange={() => {
                      setUploadMethod("upload");
                      setThumbnail("");
                    }}
                    className="h-4 w-4 text-teal-500 focus:ring-teal-400/30"
                  />
                  <span className="text-sm text-slate-300">Upload Image</span>
                </label>
              </div>
            </div>

            {uploadMethod === "url" ? (
              <div className="space-y-2">
                <Input
                  id="thumbnail"
                  type="url"
                  value={thumbnail}
                  onChange={(e) => setThumbnail(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="bg-slate-950/40 text-slate-200 placeholder:text-slate-500"
                />
                {thumbnail && (
                  <div className="mt-2">
                    <img
                      src={thumbnail}
                      alt="Thumbnail preview"
                      className="max-w-xs rounded-md border border-white/10"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  id="thumbnailFile"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleFileChange}
                  className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-teal-500 file:text-white hover:file:bg-teal-400 file:cursor-pointer bg-slate-950/40 border border-white/10 rounded-md px-3 py-2"
                  disabled={uploading}
                />
                {thumbnailPreview && (
                  <div className="mt-2">
                    <img
                      src={thumbnailPreview}
                      alt="Thumbnail preview"
                      className="max-w-xs rounded-md border border-white/10"
                    />
                    {thumbnailFile && (
                      <p className="text-xs text-slate-400 mt-1">
                        {thumbnailFile.name} ({(thumbnailFile.size / 1024).toFixed(2)} KB)
                      </p>
                    )}
                  </div>
                )}
                {uploading && (
                  <p className="text-sm text-teal-400">Uploading image...</p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="category"
              className="text-sm font-medium text-slate-200"
            >
              Category (optional)
            </label>
            <select
              id="category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-md border border-white/10 bg-slate-950/40 px-3 py-2 text-slate-200 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-400/30"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200">Tags</label>
            <div className="flex flex-wrap gap-2 rounded-md border border-white/10 bg-slate-950/40 p-3">
              {tags.length === 0 ? (
                <p className="text-sm text-slate-500">No tags available</p>
              ) : (
                tags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => handleTagToggle(tag.id)}
                    className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                      selectedTagIds.includes(tag.id)
                        ? "bg-teal-500 text-white"
                        : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    #{tag.name}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isPublished"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 rounded border-white/10 bg-slate-950/40 text-teal-500 focus:ring-teal-400/30"
            />
            <label
              htmlFor="isPublished"
              className="text-sm font-medium text-slate-200"
            >
              Publish immediately
            </label>
          </div>

          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={loading}
              className="bg-teal-500 text-white hover:bg-teal-400"
            >
              {loading ? "Creating..." : "Create Post"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="border-white/10 text-slate-300 hover:bg-white/10"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

