import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

type TagSummary = {
  name: string;
  slug: string;
};

type CategorySummary = TagSummary;

type HeaderMobileProps = {
  tags: TagSummary[];
  categories: CategorySummary[];
  pathname: string | null;
};

export function HeaderMobile({ tags, categories, pathname }: HeaderMobileProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-slate-950/90 pb-2 backdrop-blur md:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/" className="text-lg font-semibold text-white">
            Bloge
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/subscribe"
              className="rounded-full border border-teal-400/60 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
            >
              Subscribe
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-200 transition hover:border-teal-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {isOpen && (
          <div className="fixed inset-x-0 top-[72px] z-50 px-4 pb-6 ">
            <div className="grid gap-4 rounded-2xl border border-white/10 bg-slate-950/95 p-4 text-sm text-slate-200 shadow-xl backdrop-blur mt-10">
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-teal-300">
                  Tags
                </h2>
                <div className="mt-3 grid gap-2">
                  {tags.length === 0 ? (
                    <span className="text-xs text-slate-400">
                      No tags published yet.
                    </span>
                  ) : (
                    tags.map((tag) => {
                      const href = `/tag/${tag.slug}`;
                      const isActive = pathname === href;
                      return (
                        <Link
                          key={tag.slug}
                          href={href}
                          className={`rounded-full px-3 py-2 text-center font-semibold transition ${
                            isActive
                              ? "bg-teal-500/15 text-teal-200 border border-teal-400/40"
                              : "border border-white/10 bg-white/5 hover:border-teal-300 hover:bg-teal-400/10 hover:text-white"
                          }`}
                        >
                          {tag.name.toUpperCase()}
                        </Link>
                      );
                    })
                  )}
                </div>
              </section>
              <section>
                <h2 className="text-xs font-semibold uppercase tracking-[0.3em] text-teal-300">
                  Categories
                </h2>
                <div className="mt-3 grid gap-2">
                  {categories.length === 0 ? (
                    <span className="text-xs text-slate-400">
                      No categories published yet.
                    </span>
                  ) : (
                    categories.map((category) => {
                      const href = `/category/${category.slug}`;
                      const isActive = pathname === href;
                      return (
                        <Link
                          key={category.slug}
                          href={href}
                          className={`rounded-full px-3 py-2 text-center font-semibold transition ${
                            isActive
                              ? "bg-slate-100/10 text-white border border-white/40"
                              : "border border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          {category.name.toUpperCase()}
                        </Link>
                      );
                    })
                  )}
                </div>
              </section>
            </div>
          </div>
        )}
      </header>
      <div className="h-16 md:hidden" />
    </>
  );
}

