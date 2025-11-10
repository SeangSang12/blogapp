"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type CategorySummary = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  postCount: number;
};

const staticNavigation = [
  { label: "Home", href: "/" },
  { label: "Articles", href: "/blog" },
  { label: "About", href: "/#about" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [categories, setCategories] = useState<CategorySummary[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/categories", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = (await response.json()) as {
          categories?: CategorySummary[];
        };

        if (!cancelled) {
          setCategories(data.categories ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load categories", err);
          setError("Unable to load categories right now.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    if (isMenuOpen) {
      document.addEventListener("mousedown", handleClick);
      document.addEventListener("keydown", handleKey);
    }

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  const hasCategories = useMemo(() => categories.length > 0, [categories]);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-semibold text-white">
          Bloge
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
          {staticNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((value) => !value)}
              className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 transition hover:border-teal-300 hover:text-white"
              aria-haspopup="true"
              aria-expanded={isMenuOpen}
            >
              Categories
              <svg
                className={`h-3 w-3 transition-transform ${
                  isMenuOpen ? "rotate-180" : ""
                }`}
                viewBox="0 0 12 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M1.5 1.75L6 6.25L10.5 1.75"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            {isMenuOpen && (
              <div className="absolute right-0 z-50 mt-3 w-64 rounded-2xl border border-white/10 bg-slate-950/95 p-4 text-sm text-slate-200 shadow-xl backdrop-blur">
                {isLoading ? (
                  <p className="text-xs text-slate-400">Loading categories…</p>
                ) : error ? (
                  <p className="text-xs text-rose-300">{error}</p>
                ) : !hasCategories ? (
                  <p className="text-xs text-slate-400">
                    No categories have been published yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {categories.map((category) => (
                      <li key={category.id}>
                        <Link
                          href={`/category/${category.slug}`}
                          className="flex flex-col rounded-xl border border-transparent px-3 py-2 transition hover:border-teal-400/50 hover:bg-teal-500/10 hover:text-white"
                        >
                          <span className="font-medium">{category.name}</span>
                          <span className="text-xs text-slate-400">
                            {category.postCount}{" "}
                            {category.postCount === 1 ? "article" : "articles"}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </nav>
        <Link
          href="/subscribe"
          className="rounded-full border border-teal-400/60 bg-teal-500/10 px-4 py-2 text-sm font-medium text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
        >
          Subscribe
        </Link>
      </div>
    </header>
  );
}

