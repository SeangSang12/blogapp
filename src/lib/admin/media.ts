import { prisma } from "@/lib/prisma";

export type MediaSummary = {
  id: string;
  blogId: string;
  blogTitle: string | null;
  blogSlug: string | null;
  filePath: string;
  fileType: "image" | "video";
  createdAt: string;
};

export type BlogOption = {
  id: string;
  title: string;
  slug: string;
};

const MEDIA_TYPES = ["image", "video"] as const;
export type MediaTypeValue = (typeof MEDIA_TYPES)[number];

export async function getBlogOptions(): Promise<BlogOption[]> {
  const blogs = await prisma.blog.findMany({
    orderBy: [{ title: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
    },
  });

  return blogs.map((blog) => ({
    id: blog.id.toString(),
    title: blog.title,
    slug: blog.slug,
  }));
}

export async function getMediaItems(): Promise<MediaSummary[]> {
  const items = await prisma.media.findMany({
    orderBy: [{ created_at: "desc" }],
    include: {
      blog: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
    },
  });

  return items.map((item) => ({
    id: item.id.toString(),
    blogId: item.blog_id.toString(),
    blogTitle: item.blog?.title ?? null,
    blogSlug: item.blog?.slug ?? null,
    filePath: item.file_path,
    fileType: item.file_type as MediaTypeValue,
    createdAt: item.created_at.toISOString(),
  }));
}

export async function createMedia(input: {
  blogId: string;
  filePath: string;
  fileType?: MediaTypeValue;
}) {
  const blogId = BigInt(input.blogId);
  const filePath = input.filePath.trim();
  if (!filePath) {
    throw new Error("File path is required");
  }

  const fileType: MediaTypeValue = input.fileType ?? "image";
  if (!MEDIA_TYPES.includes(fileType)) {
    throw new Error("Invalid media type");
  }

  return prisma.media.create({
    data: {
      blog_id: blogId,
      file_path: filePath,
      file_type: fileType,
    },
  });
}

export async function updateMedia(input: {
  id: string;
  blogId?: string | null;
  filePath?: string | null;
  fileType?: MediaTypeValue | null;
}) {
  const id = BigInt(input.id);

  const data: {
    blog_id?: bigint;
    file_path?: string;
    file_type?: MediaTypeValue;
  } = {};

  if (input.blogId !== undefined) {
    data.blog_id =
      input.blogId && input.blogId.length > 0 ? BigInt(input.blogId) : undefined;
  }

  if (input.filePath !== undefined) {
    const trimmed = input.filePath?.trim() ?? "";
    if (!trimmed) {
      throw new Error("File path is required");
    }
    data.file_path = trimmed;
  }

  if (input.fileType !== undefined && input.fileType !== null) {
    if (!MEDIA_TYPES.includes(input.fileType)) {
      throw new Error("Invalid media type");
    }
    data.file_type = input.fileType;
  }

  if (Object.keys(data).length === 0) {
    return prisma.media.findUnique({ where: { id } });
  }

  return prisma.media.update({
    where: { id },
    data,
  });
}

export async function deleteMedia(id: string) {
  return prisma.media.delete({
    where: { id: BigInt(id) },
  });
}


