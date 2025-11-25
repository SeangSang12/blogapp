import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/shared/ui/breadcrumb";
import { Separator } from "@/components/shared/ui/separator";
import { SidebarTrigger } from "@/components/shared/ui/sidebar";
import {
  getAdminOverview,
  getRecentComments,
  getRecentFollowers,
  getRecentLikes,
} from "@/lib/admin/overview";
import {
  Users,
  FileText,
  FolderTree,
  MessageSquare,
  Heart,
  UserPlus,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const revalidate = 30;

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function truncate(text: string, maxLength: number) {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

export default async function AdminDashboardPage() {
  const [overview, recentComments, recentFollowers, recentLikes] =
    await Promise.all([
      getAdminOverview(),
      getRecentComments(5),
      getRecentFollowers(5),
      getRecentLikes(5),
    ]);

  const stats = [
    {
      title: "Total Users",
      value: overview.totalUsers,
      icon: Users,
      href: "/admin/users",
      color: "text-blue-400",
      bgColor: "bg-blue-500/10",
    },
    {
      title: "Total Posts",
      value: overview.totalBlogs,
      icon: FileText,
      href: "/admin/posts",
      color: "text-green-400",
      bgColor: "bg-green-500/10",
      subtitle: `${overview.publishedBlogs} published`,
    },
    {
      title: "Categories",
      value: overview.totalCategories,
      icon: FolderTree,
      href: "/admin/categories",
      color: "text-purple-400",
      bgColor: "bg-purple-500/10",
    },
    {
      title: "Comments",
      value: overview.totalComments,
      icon: MessageSquare,
      href: "/admin/comments",
      color: "text-yellow-400",
      bgColor: "bg-yellow-500/10",
    },
    {
      title: "Likes",
      value: overview.totalLikes,
      icon: Heart,
      href: "/admin/likes",
      color: "text-red-400",
      bgColor: "bg-red-500/10",
    },
    {
      title: "Followers",
      value: overview.totalFollowers,
      icon: UserPlus,
      href: "/admin/followers",
      color: "text-teal-400",
      bgColor: "bg-teal-500/10",
    },
  ];

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-16 shrink-0 items-center gap-2 border-b border-white/10 bg-slate-950/60 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mr-2 data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden md:block">
              <BreadcrumbLink href="/admin">Admin</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden md:block" />
            <BreadcrumbItem>
              <BreadcrumbPage>Dashboard</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-6 p-4 pt-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.title}
                href={stat.href}
                className="group rounded-xl border border-white/10 bg-slate-900/60 p-6 transition hover:border-white/20 hover:bg-slate-900/80"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-400">
                      {stat.title}
                    </p>
                    <p className="mt-2 text-3xl font-bold text-white">
                      {stat.value.toLocaleString()}
                    </p>
                    {stat.subtitle && (
                      <p className="mt-1 text-xs text-slate-500">
                        {stat.subtitle}
                      </p>
                    )}
                  </div>
                  <div
                    className={`rounded-lg ${stat.bgColor} p-3 ${stat.color}`}
                  >
                    <Icon className="size-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-xs text-slate-400 group-hover:text-teal-400">
                  <span>View details</span>
                  <ArrowRight className="ml-1 size-3 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Recent Activity Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Recent Comments */}
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Recent Comments</h2>
              <Link
                href="/admin/comments"
                className="text-xs text-slate-400 hover:text-teal-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentComments.length === 0 ? (
                <p className="text-sm text-slate-500">No comments yet</p>
              ) : (
                recentComments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-lg border border-white/5 bg-slate-950/40 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-300">
                          {comment.author.name ?? comment.author.email}
                        </p>
                        <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                          {truncate(comment.content, 80)}
                        </p>
                        {comment.blog && (
                          <p className="mt-1 text-xs text-slate-500">
                            on {comment.blog.title}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {formatDate(comment.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Followers */}
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Recent Followers</h2>
              <Link
                href="/admin/followers"
                className="text-xs text-slate-400 hover:text-teal-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentFollowers.length === 0 ? (
                <p className="text-sm text-slate-500">No followers yet</p>
              ) : (
                recentFollowers.map((follower) => (
                  <div
                    key={follower.id}
                    className="rounded-lg border border-white/5 bg-slate-950/40 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-300">
                          {follower.follower.name ?? follower.follower.email}
                        </p>
                        <p className="text-xs text-slate-500">
                          started following{" "}
                          <span className="text-slate-400">
                            {follower.following.name ?? follower.following.email}
                          </span>
                        </p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {formatDate(follower.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Likes */}
          <div className="rounded-xl border border-white/10 bg-slate-900/60 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Recent Likes</h2>
              <Link
                href="/admin/likes"
                className="text-xs text-slate-400 hover:text-teal-400"
              >
                View all
              </Link>
            </div>
            <div className="space-y-4">
              {recentLikes.length === 0 ? (
                <p className="text-sm text-slate-500">No likes yet</p>
              ) : (
                recentLikes.map((like) => (
                  <div
                    key={like.id}
                    className="rounded-lg border border-white/5 bg-slate-950/40 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-300">
                          {like.user.name ?? like.user.email}
                        </p>
                        {like.blog && (
                          <p className="mt-1 text-xs text-slate-400">
                            liked post: {like.blog.title}
                          </p>
                        )}
                        {like.comment && (
                          <p className="mt-1 text-xs text-slate-400">
                            liked comment: {truncate(like.comment.content, 50)}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-slate-500">
                      {formatDate(like.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
