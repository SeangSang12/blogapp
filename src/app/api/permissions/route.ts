import { NextResponse } from "next/server";

import {
  createPermission,
  deletePermission,
  getPermissionsSummary,
  updatePermission,
} from "@/lib/admin/permissions";

export async function GET() {
  try {
    const permissions = await getPermissionsSummary();
    return NextResponse.json({ permissions });
  } catch (error) {
    console.error("Failed to fetch permissions", error);
    return NextResponse.json(
      { error: "Failed to fetch permissions" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Permission name is required" },
        { status: 400 },
      );
    }

    const permission = await createPermission({ name, description });
    return NextResponse.json(
      {
        permission: {
          id: permission.id.toString(),
          name: permission.name,
          description: permission.description,
          createdAt: permission.created_at.toISOString(),
          updatedAt: permission.updated_at.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to create permission", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to create permission";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, name, description } = body;

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Permission ID is required" },
        { status: 400 },
      );
    }

    const permission = await updatePermission({ id, name, description });
    return NextResponse.json({
      permission: permission
        ? {
            id: permission.id.toString(),
            name: permission.name,
            description: permission.description,
            createdAt: permission.created_at.toISOString(),
            updatedAt: permission.updated_at.toISOString(),
          }
        : null,
    });
  } catch (error) {
    console.error("Failed to update permission", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to update permission";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { error: "Permission ID is required" },
        { status: 400 },
      );
    }

    await deletePermission(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete permission", error);
    const errorMessage =
      error instanceof Error ? error.message : "Failed to delete permission";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}

