import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { serializeBlogTag } from "@/lib/blog-serializer";
import { requireAdminSession, unauthorizedResponse } from "@/lib/admin-api";

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  const tags = await prisma.blogTag.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json({ tags: tags.map(serializeBlogTag) });
}
