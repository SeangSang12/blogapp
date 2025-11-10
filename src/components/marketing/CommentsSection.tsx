'use client';

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import type { CommentSummary } from "@/lib/comments";

type CommentsSectionProps = {
  comments: CommentSummary[];
  myCommentIds: string[];
  createCommentAction: (formData: FormData) => Promise<void>;
  updateCommentAction: (formData: FormData) => Promise<void>;
  deleteCommentAction: (formData: FormData) => Promise<void>;
  postSlug: string;
  postId: string;
};

type EditingState = {
  id: string;
  content: string;
} | null;

export function CommentsSection({
  comments,
  myCommentIds,
  createCommentAction,
  updateCommentAction,
  deleteCommentAction,
  postSlug,
  postId,
}: CommentsSectionProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [editing, setEditing] = useState<EditingState>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const ownedCommentIds = useMemo(() => {
    return new Set(myCommentIds);
  }, [myCommentIds]);

  const handleCreate = (formData: FormData) => {
    startTransition(async () => {
      formData.set("slug", postSlug);
      formData.set("blogId", postId);
      await createCommentAction(formData);
      formRef.current?.reset();
      router.refresh();
    });
  };

  const handleUpdate = (formData: FormData) => {
    startTransition(async () => {
      formData.set("slug", postSlug);
      formData.set("blogId", postId);
      await updateCommentAction(formData);
      setEditing(null);
      router.refresh();
    });
  };

  const handleDelete = (formData: FormData) => {
    startTransition(async () => {
      formData.set("slug", postSlug);
      formData.set("blogId", postId);
      await deleteCommentAction(formData);
      router.refresh();
    });
  };

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-white">Comments</h2>
        <p className="text-sm text-slate-400">
          Share your thoughts with the community. Provide your name and email so
          we can display your comment.
        </p>
      </div>

      <form
        ref={formRef}
        action={handleCreate}
        className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-sm"
      >
        <input type="hidden" name="slug" value={postSlug} />
        <input type="hidden" name="blogId" value={postId} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-slate-200">
            <span className="text-xs uppercase tracking-wide text-slate-400">
              Name
            </span>
            <input
              name="name"
              required
              className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              placeholder="Jane Doe"
            />
          </label>
          <label className="flex flex-col gap-1 text-slate-200">
            <span className="text-xs uppercase tracking-wide text-slate-400">
              Email
            </span>
            <input
              type="email"
              name="email"
              required
              className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-slate-200">
          <span className="text-xs uppercase tracking-wide text-slate-400">
            Comment
          </span>
          <textarea
            name="content"
            required
            rows={4}
            className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
            placeholder="What did you think about this post?"
          />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-full bg-teal-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Sending…" : "Post comment"}
        </button>
      </form>

      <div className="space-y-6">
        {comments.length === 0 && (
          <p className="rounded-3xl border border-dashed border-white/10 p-6 text-sm text-slate-400">
            No comments yet. Be the first to start the discussion!
          </p>
        )}
        {comments.map((comment) => {
          const canEdit = ownedCommentIds.has(comment.id);
          const isEditing = editing?.id === comment.id;

          if (isEditing) {
            return (
              <form
                key={comment.id}
                action={handleUpdate}
                className="space-y-4 rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-200"
              >
                <input type="hidden" name="id" value={comment.id} />
                <input type="hidden" name="slug" value={postSlug} />
                <input type="hidden" name="blogId" value={postId} />
                <label className="flex flex-col gap-1">
                  <span className="text-xs uppercase tracking-wide text-slate-400">
                    Editing comment
                  </span>
                  <textarea
                    name="content"
                    required
                    rows={4}
                    defaultValue={editing.content}
                    className="rounded-lg border border-white/10 bg-slate-950/40 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none"
                  />
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex items-center justify-center rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPending ? "Saving…" : "Save changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="inline-flex items-center justify-center rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            );
          }

          return (
            <article
              key={comment.id}
              className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-200"
            >
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-white">
                    {comment.author.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(comment.createdAt))}
                  </p>
                </div>
                {comment.isEdited && (
                  <span className="text-xs uppercase tracking-wide text-slate-400">
                    Edited
                  </span>
                )}
              </header>
              <p className="mt-4 whitespace-pre-wrap text-slate-200">
                {comment.content}
              </p>
              {canEdit && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({ id: comment.id, content: comment.content })
                    }
                    className="inline-flex items-center justify-center rounded-full border border-white/10 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/10"
                  >
                    Edit
                  </button>
                  <form action={handleDelete}>
                    <input type="hidden" name="id" value={comment.id} />
                    <input type="hidden" name="slug" value={postSlug} />
                    <input type="hidden" name="blogId" value={postId} />
                    <button
                      type="submit"
                      disabled={isPending}
                      className="inline-flex items-center justify-center rounded-full border border-rose-400/60 px-3 py-1 text-xs font-semibold text-rose-200 transition hover:border-rose-300 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

