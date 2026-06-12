import { prisma } from "@/lib/prisma";
import { slugifyText } from "@/lib/slug";
import type { BlogTagDto } from "@/lib/blog-serializer";
import { serializeBlogTag } from "@/lib/blog-serializer";

export function normalizeTagName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

async function uniqueTagSlug(base: string, excludeId?: string): Promise<string> {
  let slug = base || "tag";
  let counter = 1;
  while (true) {
    const existing = await prisma.blogTag.findFirst({
      where: {
        slug,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });
    if (!existing) return slug;
    counter += 1;
    slug = `${base}-${counter}`;
  }
}

export async function upsertTagsByNames(names: string[]): Promise<BlogTagDto[]> {
  const unique = [
    ...new Set(
      names.map(normalizeTagName).filter((n) => n.length > 0),
    ),
  ];

  const result: BlogTagDto[] = [];

  for (const name of unique) {
    let tag = await prisma.blogTag.findFirst({ where: { name } });
    if (!tag) {
      const slug = await uniqueTagSlug(slugifyText(name) || "tag");
      tag = await prisma.blogTag.create({ data: { name, slug } });
    }
    result.push(serializeBlogTag(tag));
  }

  return result;
}

export async function syncArticleTags(
  articleId: string,
  tagIds: string[],
): Promise<void> {
  await prisma.blogArticleTag.deleteMany({ where: { articleId } });
  if (tagIds.length === 0) return;
  await prisma.blogArticleTag.createMany({
    data: tagIds.map((tagId) => ({ articleId, tagId })),
    skipDuplicates: true,
  });
}
