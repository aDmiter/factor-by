"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth/require-permission";
import {
  createBlogArticle,
  deleteBlogArticle,
  listBlogArticlesAdmin,
  saveBlogCoverImage,
  updateBlogArticle,
} from "@/lib/blog-mutations";
import { BLOG_PUBLIC_PATH } from "@/lib/blog";
import { prisma } from "@/lib/prisma";
import { serializeBlogTag } from "@/lib/blog-serializer";

const articleSchema = z.object({
  title: z.string().min(1, "Укажите название"),
  slug: z.string().min(1, "Укажите slug"),
  content: z.string().optional().default(""),
  excerpt: z.string().optional().default(""),
  coverImageUrl: z.string().optional().nullable(),
  published: z.boolean().optional().default(false),
  tagNames: z.array(z.string()).optional().default([]),
});

function revalidateBlog() {
  revalidatePath("/admin/blog");
  revalidatePath(BLOG_PUBLIC_PATH);
}

export async function fetchBlogTagsAction() {
  await requirePermission("BLOG", false);
  try {
    const tags = await prisma.blogTag.findMany({ orderBy: { name: "asc" } });
    return { tags: tags.map(serializeBlogTag) };
  } catch (err) {
    console.error("[blog] tags failed:", err);
    return { tags: [] as ReturnType<typeof serializeBlogTag>[] };
  }
}

export async function fetchBlogArticlesAction() {
  await requirePermission("BLOG", false);
  try {
    const articles = await listBlogArticlesAdmin();
    return { articles };
  } catch (err) {
    console.error("[blog] list failed:", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Не удалось загрузить статьи. Проверьте миграцию: npm run db:apply-blog",
    };
  }
}

export async function saveBlogArticleAction(
  input: z.infer<typeof articleSchema>,
  id?: string,
) {
  await requirePermission("BLOG", true);

  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Некорректные данные" };
  }

  const data = parsed.data;
  const payload = {
    title: data.title,
    slug: data.slug,
    content: data.content,
    excerpt: data.excerpt,
    coverImageUrl: data.coverImageUrl || null,
    published: data.published ?? false,
    tagNames: data.tagNames,
  };

  try {
    if (id) {
      await updateBlogArticle(id, payload);
    } else {
      await createBlogArticle(payload);
    }
    revalidateBlog();
    return { ok: true as const };
  } catch (err) {
    console.error("[blog] save failed:", err);
    return {
      error:
        err instanceof Error ? err.message : "Не удалось сохранить статью",
    };
  }
}

export async function deleteBlogArticleAction(id: string) {
  await requirePermission("BLOG", true);

  try {
    await deleteBlogArticle(id);
    revalidateBlog();
    return { ok: true as const };
  } catch (err) {
    console.error("[blog] delete failed:", err);
    return {
      error:
        err instanceof Error ? err.message : "Не удалось удалить статью",
    };
  }
}

export async function uploadBlogCoverAction(formData: FormData) {
  await requirePermission("BLOG", true);

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Файл не передан" };
  }

  try {
    const imageUrl = await saveBlogCoverImage(file);
    return { imageUrl };
  } catch (err) {
    console.error("[blog] upload failed:", err);
    return {
      error:
        err instanceof Error
          ? err.message
          : "Не удалось загрузить фото (права на public/images/blog)",
    };
  }
}
