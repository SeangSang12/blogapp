import { NextResponse } from "next/server";

import {
  createRolePermission,
  deleteRolePermission,
  getRolePermissionsSummary,
} from "@/lib/admin/role-permissions";

export async function GET() {
  try {
    const rolePermissions = await getRolePermissionsSummary();
    return NextResponse.json({ rolePermissions });
  } catch (error) {
    console.error("Failed to fetch role permissions", error);
    return NextResponse.json(
      { error: "Failed to fetch role permissions" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { roleId, permissionId } = body;

    if (!roleId || typeof roleId !== "string") {
      return NextResponse.json(
        { error: "Role ID is required" },
        { status: 400 },
      );
    }

    if (!permissionId || typeof permissionId !== "string") {
      return NextResponse.json(
        { error: "Permission ID is required" },
        { status: 400 },
      );
    }

    const rolePermission = await createRolePermission({ roleId, permissionId });
    return NextResponse.json(
      {
        rolePermission: {
          roleId: rolePermission.role_id.toString(),
          permissionId: rolePermission.permission_id.toString(),
          assignedAt: rolePermission.assigned_at.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create role permission", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to create role permission";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const roleId = searchParams.get("roleId");
    const permissionId = searchParams.get("permissionId");

    if (!roleId || typeof roleId !== "string") {
      return NextResponse.json(
        { error: "Role ID is required" },
        { status: 400 },
      );
    }

    if (!permissionId || typeof permissionId !== "string") {
      return NextResponse.json(
        { error: "Permission ID is required" },
        { status: 400 },
      );
    }

    await deleteRolePermission({ roleId, permissionId });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete role permission", error);
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to delete role permission";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

