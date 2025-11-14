'use client';

import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";

export function HeroActions() {
  const { user, loading } = useAuth();

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Link
        href="/blog"
        className="rounded-full bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
      >
        Explore articles
      </Link>
      {!loading && user && (
        <Link
          href="/blog/new"
          className="rounded-full border border-teal-400/60 bg-teal-500/10 px-6 py-3 text-sm font-semibold text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
        >
          Write Post
        </Link>
      )}
      <Link
        href="#latest"
        className="text-sm font-medium text-teal-200 transition hover:text-white"
      >
        Browse latest posts →
      </Link>
    </div>
  );
}

