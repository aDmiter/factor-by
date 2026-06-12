import { notFound } from "next/navigation";
import { BlogArticlePage } from "@/components/site/blog-article-page";
import { fetchPublishedBlogArticleBySlug } from "@/lib/blog-server";
import type { Metadata } from "next";
import { excerptFromHtml } from "@/lib/blog-utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await fetchPublishedBlogArticleBySlug(slug);
  if (!article) {
    return { title: "Статья не найдена" };
  }

  const description =
    article.excerpt || excerptFromHtml(article.content);

  return {
    title: article.title,
    description,
    openGraph: {
      title: article.title,
      description,
      ...(article.coverImageUrl
        ? { images: [{ url: article.coverImageUrl }] }
        : {}),
    },
  };
}

export default async function BlogArticleRoute({ params }: PageProps) {
  const { slug } = await params;
  const article = await fetchPublishedBlogArticleBySlug(slug);
  if (!article) notFound();

  return <BlogArticlePage article={article} />;
}
