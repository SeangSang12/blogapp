"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { HeaderMobile } from "@/components/marketing/HeaderMobile";

type TagSummary = {
  name: string;
  slug: string;
};

type CategorySummary = {
  name: string;
  slug: string;
};

export function SiteHeader() {
  const pathname = usePathname();
  const [tags, setTags] = useState<TagSummary[]>([]);
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsLoading(true);
      setError(null);

      try {
        const [tagResponse, categoryResponse] = await Promise.all([
          fetch("/api/tags", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        if (!tagResponse.ok) {
          throw new Error(`Tags request failed with status ${tagResponse.status}`);
        }

        if (!categoryResponse.ok) {
          throw new Error(
            `Categories request failed with status ${categoryResponse.status}`,
          );
        }

        const tagData = (await tagResponse.json()) as { tags?: TagSummary[] };
        const categoryData = (await categoryResponse.json()) as {
          categories?: CategorySummary[];
        };

        if (!cancelled) {
          setTags(tagData.tags ?? []);
          setCategories(categoryData.categories ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load navigation data", err);
          setError("Unable to load navigation items right now.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const hasTags = useMemo(() => tags.length > 0, [tags]);
  const tagNavigation = useMemo(() => tags.slice(0, 6), [tags]);
  const categoryNavigation = useMemo(
    () => categories.slice(0, 6),
    [categories],
  );

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      <div className="block md:hidden">
        <HeaderMobile
          tags={tagNavigation}
          categories={categoryNavigation}
          pathname={pathname}
        />
      </div>
      <header className="sticky top-0 z-40 hidden border-b border-white/5 bg-slate-950/70 backdrop-blur md:block">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
          <Link href="/" className="text-xl font-semibold text-white">
            Bloge
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            {isLoading ? (
              <span className="text-xs text-slate-400">Loading tags…</span>
            ) : error ? (
              <span className="text-xs text-rose-300">{error}</span>
            ) : hasTags ? (
              tagNavigation.map((tag) => {
                const href = `/tag/${tag.slug}`;
                const isActive = pathname === href;
                return (
                  <Link
                    key={tag.slug}
                    href={href}
                    className={`rounded-full px-4 py-1.5 font-sans transition ${
                      isActive
                        ? "bg-teal-500/20 text-white shadow-[0_8px_30px_-12px_rgba(45,212,191,0.6)]"
                        : "hover:text-white"
                    }`}
                  >
                    {tag.name.toUpperCase()}
                  </Link>
                );
              })
            ) : (
              <span className="text-xs text-slate-400">
                No tags published yet.
              </span>
            )}
          </nav>
          <Link
            href="/subscribe"
            className="rounded-full border border-teal-400/60 bg-teal-500/10 px-4 py-2 text-sm font-medium text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
          >
            Subscribe
          </Link>
        </div>
      </header>
    </>
  );
}

