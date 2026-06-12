import { prisma } from "@/lib/prisma";
import {
  serializeBlogArticle,
  serializeBlogArticleCard,
  type BlogArticleCardDto,
  type BlogArticleDto,
} from "@/lib/blog-serializer";

const articleInclude = {
  tags: { include: { tag: true }, orderBy: { tag: { name: "asc" as const } } },
} as const;

export async function fetchPublishedBlogArticles(): Promise<
  BlogArticleCardDto[]
> {
  const articles = await prisma.blogArticle.findMany({
    where: { published: true },
    orderBy: [{ publishedAt: "desc" }, { sortOrder: "asc" }],
    include: articleInclude,
  });
  return articles.map(serializeBlogArticleCard);
}

export async function fetchPublishedBlogArticleBySlug(
  slug: string,
): Promise<BlogArticleDto | null> {
  const article = await prisma.blogArticle.findFirst({
    where: { slug, published: true },
    include: articleInclude,
  });
  if (!article) return null;
  return serializeBlogArticle(article);
}

export async function fetchAllBlogSlugs(): Promise<string[]> {
  const rows = await prisma.blogArticle.findMany({
    where: { published: true },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}
