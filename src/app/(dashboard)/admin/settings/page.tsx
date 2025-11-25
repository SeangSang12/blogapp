import { revalidatePath } from "next/cache";

import {
  createSetting,
  deleteSetting,
  getSettingsSummary,
  updateSetting,
} from "@/lib/admin/settings";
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

import { SettingsDataTable } from "./settings-data-table";

export const dynamic = "force-dynamic";
export const revalidate = 30;

async function createSettingAction(formData: FormData) {
  "use server";

  const keyName = formData.get("keyName");
  const value = formData.get("value");

  if (typeof keyName !== "string") {
    throw new Error("Key name is required");
  }

  await createSetting({
    keyName,
    value: typeof value === "string" ? value : null,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}

async function updateSettingAction(formData: FormData) {
  "use server";

  const id = formData.get("id");
  const keyName = formData.get("keyName");
  const value = formData.get("value");

  if (typeof id !== "string" && typeof keyName !== "string") {
    throw new Error("Either ID or key name is required");
  }

  await updateSetting({
    id: typeof id === "string" ? id : undefined,
    keyName: typeof keyName === "string" ? keyName : undefined,
    value: typeof value === "string" ? value : null,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}

async function deleteSettingAction(formData: FormData) {
  "use server";

  const idOrKey = formData.get("idOrKey");

  if (typeof idOrKey !== "string") {
    throw new Error("Setting ID or key is required");
  }

  await deleteSetting(idOrKey);

  revalidatePath("/admin/settings");
  revalidatePath("/admin");
}

export default async function AdminSettingsPage() {
  const settings = await getSettingsSummary();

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
              <BreadcrumbPage>Settings</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </header>

      <div className="flex flex-1 flex-col gap-8 p-4 pt-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-white">Settings management</h1>
          <p className="text-sm text-slate-400">
            Manage application settings and configuration values.
          </p>
        </div>

        <SettingsDataTable
          settings={settings}
          createSettingAction={createSettingAction}
          updateSettingAction={updateSettingAction}
          deleteSettingAction={deleteSettingAction}
        />
      </div>
    </div>
  );
}

