import { BlogPage } from "@/components/site/blog-page";
import { fetchPublishedBlogArticles } from "@/lib/blog-server";
import type { BlogArticleCardDto } from "@/lib/blog-serializer";
import { metadataForPath } from "@/lib/page-seo-server";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return metadataForPath("/blog");
}

export default async function BlogRoute() {
  let articles: BlogArticleCardDto[] = [];

  try {
    articles = await fetchPublishedBlogArticles();
  } catch (error) {
    console.error("[blog] Failed to load from database:", error);
  }

  return <BlogPage articles={articles} />;
}
