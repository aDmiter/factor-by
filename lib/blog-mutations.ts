import { prisma } from "@/lib/prisma";
import {
  serializeBlogArticle,
  type BlogArticleDto,
} from "@/lib/blog-serializer";
import { BLOG_IMAGE_PUBLIC_PREFIX, MAX_BLOG_IMAGE_BYTES } from "@/lib/blog";
import {
  syncUploadedImagesToRuntime,
  writeUploadedImage,
} from "@/lib/uploaded-images";
import { syncArticleTags, upsertTagsByNames } from "@/lib/blog-tags";
import { excerptFromHtml, uniqueBlogSlug } from "@/lib/blog-utils";
import { resolveImageMimeAndExt } from "@/lib/image-file";
import { slugifyText } from "@/lib/slug";

const articleInclude = {
  tags: { include: { tag: true } },
} as const;

export type BlogArticleInput = {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImageUrl: string | null;
  published: boolean;
  tagNames: string[];
};

export function normalizeArticleSlug(slug: string, title: string): string {
  return slugifyText(slug) || slugifyText(title) || "statya";
}

export async function listBlogArticlesAdmin(): Promise<BlogArticleDto[]> {
  const articles = await prisma.blogArticle.findMany({
    orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
    include: articleInclude,
  });
  return articles.map(serializeBlogArticle);
}

export async function createBlogArticle(
  input: BlogArticleInput,
): Promise<BlogArticleDto> {
  const baseSlug = normalizeArticleSlug(input.slug, input.title);
  const slug = await uniqueBlogSlug(baseSlug);
  const excerpt = input.excerpt.trim() || excerptFromHtml(input.content);
  const tags = await upsertTagsByNames(input.tagNames);

  const article = await prisma.blogArticle.create({
    data: {
      title: input.title.trim(),
      slug,
      content: input.content,
      excerpt,
      coverImageUrl: input.coverImageUrl,
      published: input.published,
      publishedAt: input.published ? new Date() : null,
      sortOrder: await prisma.blogArticle.count(),
    },
    include: articleInclude,
  });

  await syncArticleTags(
    article.id,
    tags.map((t) => t.id),
  );

  const full = await prisma.blogArticle.findUniqueOrThrow({
    where: { id: article.id },
    include: articleInclude,
  });

  return serializeBlogArticle(full);
}

export async function updateBlogArticle(
  id: string,
  input: BlogArticleInput,
): Promise<BlogArticleDto> {
  const existing = await prisma.blogArticle.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Статья не найдена");
  }

  const baseSlug = normalizeArticleSlug(input.slug, input.title);
  const slug = await uniqueBlogSlug(baseSlug, id);
  const excerpt = input.excerpt.trim() || excerptFromHtml(input.content);

  let publishedAt = existing.publishedAt;
  if (input.published && !existing.published) {
    publishedAt = new Date();
  } else if (!input.published) {
    publishedAt = null;
  }

  await prisma.blogArticle.update({
    where: { id },
    data: {
      title: input.title.trim(),
      slug,
      content: input.content,
      excerpt,
      coverImageUrl: input.coverImageUrl,
      published: input.published,
      publishedAt,
    },
  });

  const tags = await upsertTagsByNames(input.tagNames);
  await syncArticleTags(
    id,
    tags.map((t) => t.id),
  );

  const full = await prisma.blogArticle.findUniqueOrThrow({
    where: { id },
    include: articleInclude,
  });

  return serializeBlogArticle(full);
}

export async function deleteBlogArticle(id: string): Promise<void> {
  await prisma.blogArticle.delete({ where: { id } });
}

export async function saveBlogCoverImage(file: File): Promise<string> {
  const resolved = resolveImageMimeAndExt(file);
  if (!resolved) {
    throw new Error("Допустимы только JPEG, PNG и WebP");
  }

  if (file.size > MAX_BLOG_IMAGE_BYTES) {
    throw new Error("Размер файла не должен превышать 5 МБ");
  }

  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${resolved.ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeUploadedImage("blog", filename, buffer);
  syncUploadedImagesToRuntime("blog");

  return `${BLOG_IMAGE_PUBLIC_PREFIX}/${filename}`;
}
