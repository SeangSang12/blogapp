"use client";

import * as React from "react";
import {
  AudioWaveform,
  Command,
  FileText,
  FolderKanban,
  GaugeCircle,
  GalleryVerticalEnd,
  LayoutDashboard,
  Users,
  MessageSquare,
  Heart,
  Bell,
  Settings,
  FileEdit,
  LogIn,
  FileSearch,
  LayoutGrid,
  Shield,
} from "lucide-react";

import { NavMain } from "@/components/dashboard/NavMain";
import { NavProjects } from "@/components/dashboard/NavProjects";
import { NavUser } from "@/components/dashboard/NavUser";
import { TeamSwitcher } from "@/components/dashboard/TeamSwitcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/shared/ui/sidebar";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "Acme Inc",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
    {
      name: "Acme Corp.",
      logo: AudioWaveform,
      plan: "Startup",
    },
    {
      name: "Evil Corp.",
      logo: Command,
      plan: "Free",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/admin",
      icon: LayoutDashboard,
      isActive: true,
    },
    {
      title: "Content",
      url: "/admin/posts",
      icon: FileText,
      items: [
        {
          title: "Posts",
          url: "/admin/posts",
        },
        {
          title: "Categories",
          url: "/admin/categories",
        },
        {
          title: "Tags",
          url: "/admin/tags",
        },
        {
          title: "Media",
          url: "/admin/media",
        },
        {
          title: "Drafts",
          url: "/admin/drafts",
        },
        {
          title: "Comments",
          url: "/admin/comments",
        },
        {
          title: "Likes",
          url: "/admin/likes",
        },
      ],
    },
    {
      title: "Permissions",
      url: "/admin/roles",
      icon: Shield,
      items: [
        {
          title: "Roles",
          url: "/admin/roles",
        },
        {
          title: "Permissions",
          url: "/admin/permissions",
        },
        {
          title: "Role Permissions",
          url: "/admin/role-permissions",
        },
      ],
    },
    {
      title: "Audience",
      url: "/admin/users",
      icon: Users,
      items: [
        {
          title: "Users",
          url: "/admin/users",
        },
        {
          title: "Followers",
          url: "/admin/followers",
        },
        {
          title: "Notifications",
          url: "/admin/notifications",
        },
        {
          title: "Admin Sessions",
          url: "/admin/admin-sessions",
        },
        {
          title: "User Sessions",
          url: "/admin/user-sessions",
        },
      ],
    },
    {
      title: "System",
      url: "/admin/settings",
      icon: Settings,
      items: [
        {
          title: "Settings",
          url: "/admin/settings",
        },
        {
          title: "Audit Logs",
          url: "/admin/audit-logs",
        },
        {
          title: "Widgets",
          url: "/admin/widgets",
        },
      ],
    },
    {
      title: "Analytics",
      url: "#",
      icon: GaugeCircle,
    },
  ],
  projects: [
    {
      name: "Campaigns",
      url: "#",
      icon: FolderKanban,
    },
    {
      name: "Growth Experiments",
      url: "#",
      icon: AudioWaveform,
    },
    {
      name: "Operations",
      url: "#",
      icon: Command,
    },
  ],
};

export function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

