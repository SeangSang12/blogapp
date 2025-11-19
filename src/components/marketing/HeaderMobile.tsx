import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, X, User, LogOut } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shared/ui/dropdown-menu";
import { Button } from "@/components/shared/ui/button";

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
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-slate-950/90 pb-2 backdrop-blur md:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Link href="/" className="text-lg font-semibold text-white">
            Code-Tags
          </Link>
          <div className="flex items-center gap-2">
            {authLoading ? (
              <div className="h-8 w-16 animate-pulse rounded-full bg-slate-800" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-slate-900/60 p-0 text-slate-200 hover:bg-slate-800"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="h-full w-full rounded-full"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center rounded-full bg-teal-500/20 text-xs font-semibold text-teal-300">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  sideOffset={8}
                  className="w-56 border-white/10 bg-slate-900/95 p-1 shadow-lg backdrop-blur"
                >
                  <DropdownMenuLabel className="px-2 py-1.5 text-xs text-slate-400">
                    {user.email}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      router.push("/blog/new");
                    }}
                    className="cursor-pointer rounded-md px-2 py-2 text-sm text-slate-200 hover:bg-white/10"
                  >
                    <User className="mr-2 size-4" />
                    <span>Write Post</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={(e) => {
                      e.preventDefault();
                      signOut();
                    }}
                    className="cursor-pointer rounded-md px-2 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
                  >
                    <LogOut className="mr-2 size-4" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/signin"
                  className="rounded-full px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full border border-teal-400/60 bg-teal-500/10 px-3 py-1.5 text-xs font-semibold text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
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

