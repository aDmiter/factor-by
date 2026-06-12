import type { BlogArticle, BlogTag } from "@/app/generated/prisma/client";

export type BlogTagDto = {
  id: string;
  name: string;
  slug: string;
};

export type BlogArticleDto = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImageUrl: string | null;
  published: boolean;
  publishedAt: string | null;
  sortOrder: number;
  tags: BlogTagDto[];
  createdAt: string;
  updatedAt: string;
};

type ArticleWithTags = BlogArticle & {
  tags: { tag: BlogTag }[];
};

export function serializeBlogTag(tag: BlogTag): BlogTagDto {
  return { id: tag.id, name: tag.name, slug: tag.slug };
}

export function serializeBlogArticle(article: ArticleWithTags): BlogArticleDto {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    content: article.content,
    coverImageUrl: article.coverImageUrl,
    published: article.published,
    publishedAt: article.publishedAt?.toISOString() ?? null,
    sortOrder: article.sortOrder,
    tags: article.tags.map((row) => serializeBlogTag(row.tag)),
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
  };
}

export type BlogArticleCardDto = Pick<
  BlogArticleDto,
  | "id"
  | "title"
  | "slug"
  | "excerpt"
  | "coverImageUrl"
  | "publishedAt"
  | "tags"
>;

export function serializeBlogArticleCard(
  article: ArticleWithTags,
): BlogArticleCardDto {
  const full = serializeBlogArticle(article);
  return {
    id: full.id,
    title: full.title,
    slug: full.slug,
    excerpt: full.excerpt,
    coverImageUrl: full.coverImageUrl,
    publishedAt: full.publishedAt,
    tags: full.tags,
  };
}
