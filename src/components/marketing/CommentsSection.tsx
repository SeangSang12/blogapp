"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import type { CommentSummary } from "@/lib/comments";

const avatarPalette = [
  "from-sky-500 to-blue-600",
  "from-orange-500 to-amber-500",
  "from-rose-500 to-pink-500",
  "from-violet-500 to-purple-500",
  "from-teal-500 to-emerald-500",
  "from-indigo-500 to-sky-600",
] as const;

function getAvatarInitial(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  return trimmed[0]!.toUpperCase();
}

function getAvatarColor(name: string) {
  const normalized = name.trim().toLowerCase();
  if (!normalized) {
    return avatarPalette[0];
  }
  const code = Array.from(normalized).reduce(
    (acc, char) => acc + char.charCodeAt(0),
    0,
  );
  return avatarPalette[code % avatarPalette.length];
}

type CommentsSectionProps = {
  comments: CommentSummary[];
  myCommentIds: string[];
  createCommentAction: (formData: FormData) => Promise<void>;
  updateCommentAction: (formData: FormData) => Promise<void>;
  deleteCommentAction: (formData: FormData) => Promise<void>;
  togglePostLikeAction: (formData: FormData) => Promise<void>;
  toggleCommentLikeAction: (formData: FormData) => Promise<void>;
  postLikeSummary: {
    count: number;
    viewerHasLiked: boolean;
  };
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
  togglePostLikeAction,
  toggleCommentLikeAction,
  postLikeSummary,
  postSlug,
  postId,
}: CommentsSectionProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isLikePending, startLikeTransition] = useTransition();
  const [editing, setEditing] = useState<EditingState>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const ownedCommentIds = useMemo(() => {
    return new Set(myCommentIds);
  }, [myCommentIds]);

  const handleCreate = (formData: FormData) => {
    const parentId = formData.get("parentId");
    const hasParent =
      typeof parentId === "string" && parentId.trim().length > 0;

    startTransition(async () => {
      formData.set("slug", postSlug);
      formData.set("blogId", postId);
      await createCommentAction(formData);
      if (hasParent) {
        setReplyingTo(null);
      } else {
        formRef.current?.reset();
      }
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
      setReplyingTo(null);
      router.refresh();
    });
  };

  const handleTogglePostLike = (formData: FormData) => {
    startLikeTransition(async () => {
      formData.set("slug", postSlug);
      formData.set("blogId", postId);
      await togglePostLikeAction(formData);
      router.refresh();
    });
  };

  const handleToggleCommentLike = (formData: FormData) => {
    startLikeTransition(async () => {
      formData.set("slug", postSlug);
      await toggleCommentLikeAction(formData);
      router.refresh();
    });
  };

  const renderReplyForm = (parentId: string) => (
    <form
      action={handleCreate}
      className="mt-4 space-y-4 rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-200 shadow-[0_15px_30px_-20px_rgba(15,23,42,0.7)]"
    >
      <input type="hidden" name="parentId" value={parentId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-slate-200">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
            Name
          </span>
          <input
            name="name"
            required
            className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            placeholder="Jane Doe"
          />
        </label>
        <label className="flex flex-col gap-1 text-slate-200">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
            Email
          </span>
          <input
            type="email"
            name="email"
            required
            className="rounded-lg border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            placeholder="you@example.com"
          />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-slate-200">
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
          Reply
        </span>
        <textarea
          name="content"
          required
          rows={3}
          className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
          placeholder="Share your thoughts…"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-full bg-linear-to-r from-teal-500 via-emerald-500 to-cyan-500 px-4 py-2 text-xs font-semibold text-white transition hover:from-teal-400 hover:via-emerald-400 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Sending…" : "Post reply"}
        </button>
        <button
          type="button"
          onClick={() => setReplyingTo(null)}
          className="inline-flex items-center justify-center rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </form>
  );

  const renderCommentThreads = (items: CommentSummary[], depth = 0) => {
    const containerBase =
      "space-y-4 transition-all duration-200 ease-out will-change-transform";
    const containerWithDepth =
      depth > 0
        ? `${containerBase} border-l border-white/10 pl-4 sm:pl-8`
        : containerBase;

    return items.map((comment) => {
      const canEdit = ownedCommentIds.has(comment.id);
      const isEditingCurrent = editing?.id === comment.id;
      const isReplyingCurrent = replyingTo === comment.id;

      if (isEditingCurrent) {
        return (
          <div key={comment.id} className={containerWithDepth}>
            <form
              action={handleUpdate}
              className="space-y-5 rounded-3xl border border-white/10 bg-linear-to-br from-slate-950/70 via-slate-900/70 to-slate-950/50 p-6 text-sm text-slate-200 shadow-[0_25px_50px_-18px_rgba(15,23,42,0.6)] backdrop-blur-xl"
            >
              <input type="hidden" name="id" value={comment.id} />
              <input type="hidden" name="slug" value={postSlug} />
              <input type="hidden" name="blogId" value={postId} />
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium uppercase tracking-[0.25em] text-slate-400">
                  Editing comment
                </span>
                <textarea
                  name="content"
                  required
                  rows={4}
                  defaultValue={editing.content}
                  className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 shadow-inner shadow-black/20 transition focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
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
                  className="inline-flex items-center justify-center rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        );
      }

      return (
        <div key={comment.id} className={containerWithDepth}>
          <article className="relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-slate-950/80 via-slate-900/70 to-slate-950/60 p-6 text-sm text-slate-200 shadow-[0_35px_60px_-25px_rgba(15,23,42,0.75)] backdrop-blur-xl transition hover:border-white/20">
            <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-teal-500/5 via-transparent to-cyan-500/10" />
            <header className="relative flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-1 items-start gap-3 sm:gap-4">
                <div
                  className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-linear-to-br ${getAvatarColor(comment.author.name)} text-sm font-semibold text-white shadow-lg shadow-black/20`}
                >
                  {getAvatarInitial(comment.author.name)}
                </div>
                <div className="space-y-1 text-left">
                  <p className="text-sm font-semibold text-white">
                    {comment.author.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Intl.DateTimeFormat("en-US", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(comment.createdAt))}
                  </p>
                </div>
              </div>
              {comment.isEdited && (
                <span className="relative rounded-full border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-300">
                  Edited
                </span>
              )}
            </header>
            <p className="relative mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
              {comment.content}
            </p>
            <div className="relative mt-5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <form action={handleToggleCommentLike}>
                <input type="hidden" name="commentId" value={comment.id} />
                <button
                  type="submit"
                  disabled={isLikePending}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-semibold transition ${
                    comment.viewerHasLiked
                      ? "border-teal-400/50 bg-teal-500/15 text-teal-200 hover:border-teal-300 hover:bg-teal-500/25"
                      : "border-white/10 text-slate-200 hover:border-white/30 hover:bg-white/10"
                  } ${
                    isLikePending
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer"
                  }`}
                >
                  <span className="text-sm">
                    {comment.viewerHasLiked ? "♥" : "♡"}
                  </span>
                  <span>{comment.likeCount.toLocaleString()}</span>
                </button>
              </form>
              <button
                type="button"
                onClick={() => {
                  setReplyingTo((current) =>
                    current === comment.id ? null : comment.id,
                  );
                  setEditing(null);
                }}
                className="inline-flex items-center justify-center rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-white transition hover:border-teal-300 hover:bg-teal-500/10"
              >
                {replyingTo === comment.id ? "Close reply" : "Reply"}
              </button>
              {canEdit && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingTo(null);
                      setEditing({ id: comment.id, content: comment.content });
                    }}
                    className="inline-flex items-center justify-center rounded-full border border-white/15 px-4 py-1.5 text-xs font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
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
                      className="inline-flex items-center justify-center rounded-full border border-rose-400/60 px-4 py-1.5 text-xs font-semibold text-rose-200 transition hover:border-rose-300 hover:bg-rose-500/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </form>
                </>
              )}
            </div>
            {isReplyingCurrent && renderReplyForm(comment.id)}
          </article>
          {comment.replies.length > 0 && (
            <div className="space-y-6">
              {renderCommentThreads(comment.replies, depth + 1)}
            </div>
          )}
        </div>
      );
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

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/10 bg-linear-to-br from-slate-950/80 via-slate-900/70 to-slate-950/60 p-6 text-sm text-slate-200 shadow-[0_25px_45px_-20px_rgba(15,23,42,0.65)] backdrop-blur-xl">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-white">
            Enjoyed this article?
          </p>
          <p className="text-xs text-slate-400">
            {postLikeSummary.count.toLocaleString()}{" "}
            {postLikeSummary.count === 1 ? "person likes" : "people like"} this
            post.
          </p>
        </div>
        <form action={handleTogglePostLike}>
          <button
            type="submit"
            disabled={isLikePending}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              postLikeSummary.viewerHasLiked
                ? "border-teal-400/60 bg-teal-500/15 text-teal-200 hover:border-teal-300 hover:bg-teal-500/25"
                : "border-white/15 text-slate-200 hover:border-white/30 hover:bg-white/10"
            } ${
              isLikePending
                ? "cursor-not-allowed opacity-60"
                : "cursor-pointer"
            }`}
          >
            <span className="text-base">
              {postLikeSummary.viewerHasLiked ? "♥" : "♡"}
            </span>
            <span>{postLikeSummary.count.toLocaleString()}</span>
          </button>
        </form>
      </div>

      <form
        ref={formRef}
        action={handleCreate}
        className="space-y-6 rounded-3xl border border-white/10 bg-linear-to-br from-slate-950/70 via-slate-900/70 to-slate-950/50 p-7 text-sm shadow-[0_25px_50px_-12px_rgba(15,23,42,0.45)] backdrop-blur-xl transition hover:border-white/20"
      >
        <input type="hidden" name="slug" value={postSlug} />
        <input type="hidden" name="blogId" value={postId} />
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="flex flex-col gap-2 text-slate-200">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
              Name
            </span>
            <input
              name="name"
              required
              className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 shadow-inner shadow-black/20 transition focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              placeholder="Jane Doe"
            />
          </label>
          <label className="flex flex-col gap-2 text-slate-200">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
              Email
            </span>
            <input
              type="email"
              name="email"
              required
              className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 shadow-inner shadow-black/20 transition focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
              placeholder="you@example.com"
            />
          </label>
        </div>
        <label className="flex flex-col gap-2 text-slate-200">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
            Comment
          </span>
          <textarea
            name="content"
            required
            rows={4}
            className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-sm text-white placeholder:text-slate-500 shadow-inner shadow-black/20 transition focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30"
            placeholder="What did you think about this post?"
          />
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-teal-500 via-emerald-500 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/20 transition hover:from-teal-400 hover:via-emerald-400 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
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
        {renderCommentThreads(comments)}
      </div>
    </section>
  );
}

