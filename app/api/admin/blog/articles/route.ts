import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession, unauthorizedResponse } from "@/lib/admin-api";
import { createBlogArticle, listBlogArticlesAdmin } from "@/lib/blog-mutations";

const articleBodySchema = z.object({
  title: z.string().min(1, "Укажите название"),
  slug: z.string().optional().default(""),
  content: z.string().optional().default(""),
  excerpt: z.string().optional().default(""),
  coverImageUrl: z.string().optional().nullable(),
  published: z.boolean().optional().default(false),
  tagNames: z.array(z.string()).optional().default([]),
});

export async function GET() {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  try {
    const articles = await listBlogArticlesAdmin();
    return NextResponse.json({ articles });
  } catch (err) {
    console.error("[blog API] GET:", err);
    return NextResponse.json(
      { error: "Не удалось загрузить статьи" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) return unauthorizedResponse();

  const parsed = articleBodySchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
      { status: 400 },
    );
  }

  try {
    const data = parsed.data;
    const article = await createBlogArticle({
      title: data.title,
      slug: data.slug,
      content: data.content,
      excerpt: data.excerpt,
      coverImageUrl: data.coverImageUrl || null,
      published: data.published ?? false,
      tagNames: data.tagNames,
    });
    return NextResponse.json({ article });
  } catch (err) {
    console.error("[blog API] POST:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Не удалось сохранить статью",
      },
      { status: 500 },
    );
  }
}
