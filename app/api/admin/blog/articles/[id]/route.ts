import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { serializeBlogArticle } from "@/lib/blog-serializer";
import { deleteBlogArticle, updateBlogArticle } from "@/lib/blog-mutations";
import { requireAdminSession, unauthorizedResponse } from "@/lib/admin-api";

const articlePatchSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().optional(),
  content: z.string().optional(),
  excerpt: z.string().optional(),
  coverImageUrl: z.string().optional().nullable(),
  published: z.boolean().optional(),
  tagNames: z.array(z.string()).optional(),
});

const articleInclude = {
  tags: { include: { tag: true } },
} as const;

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  const article = await prisma.blogArticle.findUnique({
    where: { id },
    include: articleInclude,
  });

  if (!article) {
    return NextResponse.json({ error: "Статья не найдена" }, { status: 404 });
  }

  return NextResponse.json({ article: serializeBlogArticle(article) });
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;
  const existing = await prisma.blogArticle.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Статья не найдена" }, { status: 404 });
  }

  const parsed = articlePatchSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
      { status: 400 },
    );
  }

  const data = parsed.data;

  try {
    const article = await updateBlogArticle(id, {
      title: data.title ?? existing.title,
      slug: data.slug ?? existing.slug,
      content: data.content ?? existing.content,
      excerpt: data.excerpt ?? existing.excerpt,
      coverImageUrl:
        data.coverImageUrl !== undefined
          ? data.coverImageUrl
          : existing.coverImageUrl,
      published: data.published ?? existing.published,
      tagNames:
        data.tagNames ??
        (
          await prisma.blogArticle.findUnique({
            where: { id },
            include: { tags: { include: { tag: true } } },
          })
        )?.tags.map((t) => t.tag.name) ??
        [],
    });
    return NextResponse.json({ article });
  } catch (err) {
    console.error("[blog API] PATCH:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Не удалось сохранить статью",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  const { id } = await context.params;

  try {
    await deleteBlogArticle(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[blog API] DELETE:", err);
    return NextResponse.json(
      { error: "Не удалось удалить статью" },
      { status: 500 },
    );
  }
}
