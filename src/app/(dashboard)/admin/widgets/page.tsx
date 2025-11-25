import { revalidatePath } from "next/cache";

import {
  createWidget,
  deleteWidget,
  getWidgetsSummary,
  updateWidget,
} from "@/lib/admin/widgets";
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

import { WidgetsDataTable } from "./widgets-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

async function createWidgetAction(formData: FormData) {
  "use server";

  const key = formData.get("key");
  const title = formData.get("title");
  const description = formData.get("description");
  const position = formData.get("position");
  const config = formData.get("config");
  const isEnabled = formData.get("isEnabled") === "true";
  const createdBy = formData.get("createdBy");

  if (typeof key !== "string") {
    throw new Error("Key is required");
  }

  if (typeof title !== "string") {
    throw new Error("Title is required");
  }

  await createWidget({
    key,
    title,
    description: typeof description === "string" ? description : null,
    position: typeof position === "string" ? parseInt(position, 10) : undefined,
    config: config ? JSON.parse(config as string) : undefined,
    isEnabled,
    createdBy: typeof createdBy === "string" ? createdBy : null,
  });

  revalidatePath("/admin/widgets");
  revalidatePath("/admin");
}

async function updateWidgetAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const key = formData.get("key");
  const title = formData.get("title");
  const description = formData.get("description");
  const position = formData.get("position");
  const config = formData.get("config");
  const isEnabled = formData.get("isEnabled");
  const updatedBy = formData.get("updatedBy");

  if (typeof id !== "string") {
    throw new Error("Widget ID is required");
  }

  await updateWidget({
    id,
    key: typeof key === "string" ? key : null,
    title: typeof title === "string" ? title : null,
    description: typeof description === "string" ? description : null,
    position: typeof position === "string" ? parseInt(position, 10) : undefined,
    config: config ? JSON.parse(config as string) : undefined,
    isEnabled: isEnabled === "true" ? true : isEnabled === "false" ? false : undefined,
    updatedBy: typeof updatedBy === "string" ? updatedBy : null,
  });

  revalidatePath("/admin/widgets");
  revalidatePath("/admin");
}

async function deleteWidgetAction(formData: FormData) {
  "use server";

  const id = formData.get("id");

  if (typeof id !== "string") {
    throw new Error("Widget ID is required");
  }

  await deleteWidget(id);

  revalidatePath("/admin/widgets");
  revalidatePath("/admin");
}

export default async function AdminWidgetsPage() {
  const widgets = await getWidgetsSummary();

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
              <BreadcrumbPage>Widgets</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Widget management</h1>
          <p className="text-sm text-slate-400">
            Manage admin dashboard widgets and their configuration.
          </p>
        </div>

        <WidgetsDataTable
          widgets={widgets}
          createWidgetAction={createWidgetAction}
          updateWidgetAction={updateWidgetAction}
          deleteWidgetAction={deleteWidgetAction}
        />
      </div>
    </div>
  );
}

