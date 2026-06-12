import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BlogArticleDto } from "@/lib/blog-serializer";
import { BLOG_PUBLIC_PATH } from "@/lib/blog";
import { BlogArticleMeta } from "./blog-page";

type BlogArticlePageProps = {
  article: BlogArticleDto;
};

export function BlogArticlePage({ article }: BlogArticlePageProps) {
  return (
    <article className="blog-article">
      <div className="container mx-auto px-6">
        <Link href={BLOG_PUBLIC_PATH} className="blog-article__back">
          <ArrowLeft size={16} aria-hidden />
          Все статьи
        </Link>

        {article.coverImageUrl ? (
          <div className="blog-article__cover">
            <Image
              src={article.coverImageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="100vw"
              priority
            />
          </div>
        ) : null}

        <h1 className="blog-article__title">{article.title}</h1>

        <div className="blog-article__meta">
          <BlogArticleMeta date={article.publishedAt} />
          {article.tags.map((tag) => (
            <span key={tag.id} className="blog-article__tag">
              {tag.name}
            </span>
          ))}
        </div>

        <div
          className="blog-article__content"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />
      </div>
    </article>
  );
}
