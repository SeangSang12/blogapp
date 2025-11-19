"use client";

import { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { User, LogOut } from "lucide-react";

import { HeaderMobile } from "@/components/marketing/HeaderMobile";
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

type CategorySummary = {
  name: string;
  slug: string;
};

type SiteHeaderProps = {
  tags: TagSummary[];
  categories: CategorySummary[];
};

export function SiteHeader({ tags = [], categories = [] }: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading, signOut } = useAuth();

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
            Code-Tags
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
            {tagNavigation.length > 0 ? (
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
                No tags available
              </span>
            )}
          </nav>
          <div className="flex items-center gap-3">
            {authLoading ? (
              <div className="h-9 w-20 animate-pulse rounded-full bg-slate-800" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/60 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 hover:text-white"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="h-6 w-6 rounded-full"
                      />
                    ) : (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-500/20 text-xs font-semibold text-teal-300">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="hidden sm:inline">{user.name}</span>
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
              <div className="flex items-center gap-3">
                <Link
                  href="/signin"
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full border border-teal-400/60 bg-teal-500/10 px-4 py-2 text-sm font-medium text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
            <Link
              href="/subscribe"
              className="rounded-full border border-teal-400/60 bg-teal-500/10 px-4 py-2 text-sm font-medium text-teal-200 transition hover:border-teal-300 hover:bg-teal-400/20 hover:text-white"
            >
              Subscribe
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}

